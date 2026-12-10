import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checkerPath = path.join(repoRoot, "scripts/check-skill-drift.mjs");
const sdkRoot =
  process.env.SENDMUX_SDK ||
  "/Users/rj/Desktop/GIT-REPOS/sendmux-sdk";
function mcpSourceRoot(root) {
  const project = readFileSync(path.join(root, "packages/python/mcp/pyproject.toml"), "utf8").split(/^\[project\][ \t]*$/m)[1]?.split(/^\[/m)[0];
  const name = project?.match(/^name[ \t]*=[ \t]*(["'])([^"'\r\n]+)\1[ \t]*(?:#.*)?$/m)?.[2];
  assert.ok(name === "sendmux-mcp" || name === "qubrics-mcp", "fixture requires a supported MCP identity");
  return `packages/python/mcp/${name === "qubrics-mcp" ? "qubrics/mcp" : "sendmux_mcp"}`;
}
const sourceMcpRoot = mcpSourceRoot(sdkRoot);
const appOpenApi =
  process.env.SENDMUX_APP_OPENAPI ||
  path.join(
    sdkRoot,
    `${sourceMcpRoot}/openapi/openapi-app.json`,
  );
const sendingOpenApi =
  process.env.SENDMUX_SENDING_OPENAPI ||
  path.join(
    sdkRoot,
    `${sourceMcpRoot}/openapi/openapi-sending.json`,
  );
const publicSkillEntries = [
  "SKILL.md",
  "evals",
  "references",
  "scripts",
  "assets",
];
const minimalSdkFiles = [
  "packages/ts/sdk/package.json",
  "packages/ts/sending/package.json",
  "packages/ts/mailbox/package.json",
  "packages/ts/management/package.json",
  "packages/ts/cli/package.json",
  "packages/ts/cli/src/commands/agent/register.ts",
  "packages/ts/cli/src/commands/agent/invite-owner.ts",
  "packages/ts/cli/src/generated/operations.ts",
  "packages/ts/cli/src/base-command.ts",
  "packages/ts/cli/src/profiles.ts",
  "packages/ts/cli/README.md",
  "packages/php/sdk/composer.json",
  "packages/php/sending/composer.json",
  "packages/php/mailbox/composer.json",
  "packages/php/management/composer.json",
  "packages/python/sdk/pyproject.toml",
  "packages/python/sending/pyproject.toml",
  "packages/python/mailbox/pyproject.toml",
  "packages/python/management/pyproject.toml",
  "packages/python/mcp/pyproject.toml",
  `${sourceMcpRoot}/curation.py`,
  `${sourceMcpRoot}/config.py`,
  `${sourceMcpRoot}/hosted.py`,
  `${sourceMcpRoot}/mcp-contract.json`,
  "packages/python/mcp/README.md",
  ...["sdk", "sending", "mailbox", "management"].map((component) => {
    const directory = `packages/ruby/${component}`;
    const name = existsSync(path.join(sdkRoot, `${directory}/qubrics-${component}.gemspec`))
      ? `qubrics-${component}` : `sendmux-${component}`;
    return `${directory}/${name}.gemspec`;
  }),
  "go/go.mod",
];

function makeSkillsFixture(t) {
  const fixtureRoot = mkdtempSync(path.join(os.tmpdir(), "sendmux-skill-drift-"));
  t.diagnostic(`fixture created: ${fixtureRoot}`);
  t.after(() => {
    rmSync(fixtureRoot, { recursive: true, force: true });
    assert.equal(existsSync(fixtureRoot), false);
    t.diagnostic(`fixture removed: ${fixtureRoot}`);
  });

  for (const relativePath of ["README.md", "skills.sh.json"]) {
    cpSync(path.join(repoRoot, relativePath), path.join(fixtureRoot, relativePath));
  }

  const fixtureSkillsRoot = path.join(fixtureRoot, "skills");
  mkdirSync(fixtureSkillsRoot);
  for (const skillName of readdirSync(path.join(repoRoot, "skills"))) {
    const sourceSkillRoot = path.join(repoRoot, "skills", skillName);
    const fixtureSkillRoot = path.join(fixtureSkillsRoot, skillName);
    mkdirSync(fixtureSkillRoot);
    for (const entry of publicSkillEntries) {
      const sourcePath = path.join(sourceSkillRoot, entry);
      if (existsSync(sourcePath)) {
        cpSync(sourcePath, path.join(fixtureSkillRoot, entry), { recursive: true });
      }
    }
  }

  return fixtureRoot;
}

function runChecker(skillsRoot, overrides = {}) {
  return spawnSync(process.execPath, [checkerPath], {
    cwd: repoRoot,
    encoding: "utf8",
    env: {
      ...process.env,
      SENDMUX_SKILLS_ROOT: skillsRoot,
      SENDMUX_SDK: overrides.sdkRoot || sdkRoot,
      SENDMUX_APP_OPENAPI: overrides.appOpenApi || appOpenApi,
      SENDMUX_SENDING_OPENAPI: overrides.sendingOpenApi || sendingOpenApi,
    },
  });
}

function makeContractFixture(t) {
  const skillsRoot = makeSkillsFixture(t);
  const fixtureSdkRoot = path.join(skillsRoot, "sdk");
  for (const relativePath of minimalSdkFiles) {
    const targetPath = path.join(fixtureSdkRoot, relativePath);
    mkdirSync(path.dirname(targetPath), { recursive: true });
    cpSync(path.join(sdkRoot, relativePath), targetPath);
  }

  const fixtureOpenApiRoot = path.join(skillsRoot, "openapi");
  mkdirSync(fixtureOpenApiRoot);
  const fixtureAppOpenApi = path.join(fixtureOpenApiRoot, "openapi-app.json");
  const fixtureSendingOpenApi = path.join(
    fixtureOpenApiRoot,
    "openapi-sending.json",
  );
  cpSync(appOpenApi, fixtureAppOpenApi);
  cpSync(sendingOpenApi, fixtureSendingOpenApi);

  return {
    skillsRoot,
    sdkRoot: fixtureSdkRoot,
    appOpenApi: fixtureAppOpenApi,
    sendingOpenApi: fixtureSendingOpenApi,
  };
}

function runFixtureChecker(fixture) {
  return runChecker(fixture.skillsRoot, fixture);
}

function mutateJson(filePath, mutate) {
  const value = JSON.parse(readFileSync(filePath, "utf8"));
  mutate(value);
  writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function contractPath(fixture) {
  return path.join(
    fixture.sdkRoot,
    `${mcpSourceRoot(fixture.sdkRoot)}/mcp-contract.json`,
  );
}

function replaceFixtureText(filePath, currentText, replacement) {
  const text = readFileSync(filePath, "utf8");
  const updated = text.replaceAll(currentText, replacement);
  assert.notEqual(updated, text, `${currentText} must exist in ${filePath}`);
  writeFileSync(filePath, updated);
}

function replaceDirectUploadCode(skillsRoot, replacement) {
  const skillPath = path.join(
    skillsRoot,
    "skills/qubrics-attachments/SKILL.md",
  );
  const skillText = readFileSync(skillPath, "utf8");
  const updated = skillText.replace(
    /(Sending API direct upload with an API key:\n\n```bash\n)[\s\S]*?(\n```)/,
    `$1${replacement}$2`,
  );
  assert.notEqual(updated, skillText, "direct upload fixture section must exist");
  writeFileSync(skillPath, updated);
}

function mutateDirectUploadCode(skillsRoot, mutate) {
  const skillPath = path.join(
    skillsRoot,
    "skills/qubrics-attachments/SKILL.md",
  );
  const skillText = readFileSync(skillPath, "utf8");
  const sectionPattern =
    /(Sending API direct upload with an API key:\n\n```bash\n)([\s\S]*?)(\n```)/;
  const section = skillText.match(sectionPattern);
  assert.ok(section, "direct upload fixture section must exist");
  const mutatedCode = mutate(section[2]);
  assert.notEqual(mutatedCode, section[2], "direct upload fixture must change");
  writeFileSync(
    skillPath,
    skillText.replace(sectionPattern, `$1${mutatedCode}$3`),
  );
}

function appendToGettingStarted(skillsRoot, text) {
  const skillPath = path.join(
    skillsRoot,
    "skills/qubrics-getting-started/SKILL.md",
  );
  const skillText = readFileSync(skillPath, "utf8");
  writeFileSync(skillPath, `${skillText}\n${text}\n`);
}

function replaceInGettingStarted(skillsRoot, currentText, replacement) {
  const skillPath = path.join(
    skillsRoot,
    "skills/qubrics-getting-started/SKILL.md",
  );
  const skillText = readFileSync(skillPath, "utf8");
  const updated = skillText.replace(currentText, replacement);
  assert.notEqual(updated, skillText, "getting-started fixture must change");
  writeFileSync(skillPath, updated);
}

const argvDirectUpload = [
  'curl -X POST "https://api.qubrics.com/v1/emails/attachments?filename=report.pdf" \\',
  '  -H "Authorization: Bearer $SENDMUX_MBX_KEY" \\',
  '  -H "Content-Type: application/pdf" \\',
  '  -H "Content-Length: $SIZE_BYTES" \\',
  "  --data-binary @./report.pdf",
].join("\n");

test("accepts the documented generic SENDMUX_API_KEY alongside surface keys", (t) => {
  const fixture = makeContractFixture(t);
  const file = path.join(fixture.skillsRoot, "skills/qubrics-mcp-setup/SKILL.md");
  writeFileSync(file, `${readFileSync(file, "utf8")}\nSENDMUX_API_KEY\n`);
  const result = runFixtureChecker(fixture);
  assert.equal(result.status, 0, result.stderr);
});

test("MCP Python roots follow exact project identities and reject unknown names without a path fallback", (t) => {
  const fixture = makeContractFixture(t);
  const originalRoot = mcpSourceRoot(fixture.sdkRoot);
  const canonicalRoot = "packages/python/mcp/qubrics/mcp";
  if (originalRoot !== canonicalRoot) {
    mkdirSync(path.dirname(path.join(fixture.sdkRoot, canonicalRoot)), { recursive: true });
    renameSync(path.join(fixture.sdkRoot, originalRoot), path.join(fixture.sdkRoot, canonicalRoot));
  }
  for (const component of ["sdk", "sending", "mailbox", "management", "mcp"]) {
    const file = path.join(fixture.sdkRoot, `packages/python/${component}/pyproject.toml`);
    writeFileSync(file, readFileSync(file, "utf8").replace(/^name\s*=\s*["'][^"']+["']/m, `name = "qubrics-${component}"`));
  }
  const pyproject = path.join(fixture.sdkRoot, "packages/python/mcp/pyproject.toml");
  writeFileSync(pyproject, `[tool.fixture]\nname = "sendmux-mcp"\n${readFileSync(pyproject, "utf8")}`);
  mutateJson(contractPath(fixture), (contract) => { contract.package.identity = "qubrics-mcp"; });
  let result = runFixtureChecker(fixture);
  assert.equal(result.status, 0, result.stderr);

  const legacyRoot = path.join(fixture.sdkRoot, "packages/python/mcp/sendmux_mcp");
  renameSync(path.join(fixture.sdkRoot, canonicalRoot), legacyRoot);
  replaceFixtureText(pyproject, 'name = "qubrics-mcp"', 'name = "sendmux-mcp"');
  result = runFixtureChecker(fixture);
  assert.equal(result.status, 0, result.stderr);

  replaceFixtureText(pyproject, 'name = "sendmux-mcp"', 'name = "sendmux-mcp" trailing');
  result = runFixtureChecker(fixture);
  assert.equal(result.status, 1, "malformed project identity must fail closed");
  assert.match(result.stderr, /Unsupported MCP project.name: null/);
  replaceFixtureText(pyproject, 'name = "sendmux-mcp" trailing', 'name = "sendmux-mcp" # valid comment');
  result = runFixtureChecker(fixture);
  assert.equal(result.status, 0, result.stderr);

  replaceFixtureText(pyproject, 'name = "sendmux-mcp"', 'name = "other-mcp"');
  result = runFixtureChecker(fixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Unsupported MCP project.name/);
});

test("accepts legacy and Qubrics Ruby gemspec filenames only with matching package names", (t) => {
  const fixture = makeContractFixture(t);
  for (const prefix of ["qubrics", "sendmux"]) {
    for (const component of ["sdk", "sending", "mailbox", "management"]) {
      const directory = path.join(fixture.sdkRoot, `packages/ruby/${component}`);
      const files = readdirSync(directory).filter((file) => file.endsWith(".gemspec"));
      assert.equal(files.length, 1);
      const original = path.join(directory, files[0]);
      const target = path.join(directory, `${prefix}-${component}.gemspec`);
      writeFileSync(original, readFileSync(original, "utf8").replace(/spec\.name\s*=\s*["'][^"']+["']/, `spec.name = "${prefix}-${component}"`));
      if (original !== target) renameSync(original, target);
    }
    let result = runFixtureChecker(fixture);
    assert.equal(result.status, 0, result.stderr);
    const sdkSpec = path.join(fixture.sdkRoot, `packages/ruby/sdk/${prefix}-sdk.gemspec`);
    replaceFixtureText(sdkSpec, `${prefix}-sdk`, "unrelated-sdk");
    result = runFixtureChecker(fixture);
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp(`expected name ${prefix}-sdk, found unrelated-sdk`));
    replaceFixtureText(sdkSpec, "unrelated-sdk", `${prefix}-sdk`);
  }
});

test("rejects a bogus surface API key even when SDK prose mentions it", (t) => {
  const fixture = makeContractFixture(t);
  for (const relativePath of [
    "skills/qubrics-mcp-setup/SKILL.md",
    "sdk/packages/python/mcp/README.md",
  ]) {
    const file = path.join(fixture.skillsRoot, relativePath);
    writeFileSync(file, `${readFileSync(file, "utf8")}\nSENDMUX_BOGUS_API_KEY\n`);
  }
  const result = runFixtureChecker(fixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /undocumented env var SENDMUX_BOGUS_API_KEY/);
  t.diagnostic("SENDMUX_BOGUS_API_KEY rejected with exit 1");
});

test("validates Qubrics environment aliases against declared MCP surfaces", (t) => {
  const fixture = makeContractFixture(t);
  const skill = path.join(fixture.skillsRoot, "skills/qubrics-mcp-setup/SKILL.md");
  writeFileSync(skill, `${readFileSync(skill, "utf8")}\nQUBRICS_API_KEY QUBRICS_MAILBOX_API_KEY\n`);
  const valid = runFixtureChecker(fixture);
  assert.equal(valid.status, 0, valid.stderr);
  const readme = path.join(fixture.sdkRoot, "packages/python/mcp/README.md");
  writeFileSync(readme, `${readFileSync(readme, "utf8")}\nQUBRICS_BOGUS_API_KEY\n`);
  writeFileSync(skill, `${readFileSync(skill, "utf8")}\nQUBRICS_BOGUS_API_KEY\n`);
  const bogus = runFixtureChecker(fixture);
  assert.equal(bogus.status, 1);
  assert.match(bogus.stderr, /undocumented env var QUBRICS_BOGUS_API_KEY/);
});

test("rejects a surface API key after its surface is removed from SDK SURFACES", (t) => {
  const fixture = makeContractFixture(t);
  replaceFixtureText(
    path.join(fixture.sdkRoot, mcpSourceRoot(fixture.sdkRoot), "config.py"),
    'SURFACES: tuple[Surface, ...] = ("mailbox", "management", "sending")',
    'SURFACES: tuple[Surface, ...] = ("management", "sending")',
  );
  const readme = path.join(fixture.sdkRoot, "packages/python/mcp/README.md");
  writeFileSync(readme, `${readFileSync(readme, "utf8")}\nSENDMUX_MAILBOX_API_KEY\n`);
  appendToGettingStarted(fixture.skillsRoot, "SENDMUX_MAILBOX_API_KEY");
  const result = runFixtureChecker(fixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /undocumented env var SENDMUX_MAILBOX_API_KEY/);
  t.diagnostic("Removed mailbox surface key rejected with exit 1");
});

test("rejects a stale PHP Composer name on the renamed SDK candidate", (t) => {
  const fixture = makeContractFixture(t);
  mutateJson(path.join(fixture.sdkRoot, "packages/php/sending/composer.json"), (manifest) => {
    manifest.name = "sendmux/sending";
  });
  const result = runFixtureChecker(fixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /expected name qubrics\/sending, found sendmux\/sending/);
  t.diagnostic("Stale sendmux/sending Composer name rejected with exit 1");
});

test("distinguishes negative proof-of-work guidance from obsolete instructions", (t) => {
  const fixtureRoot = makeSkillsFixture(t);
  replaceDirectUploadCode(fixtureRoot, argvDirectUpload);

  const result = runChecker(fixtureRoot);
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stderr, /obsolete proof of work guidance/);

  const obsoleteFixtureRoot = makeSkillsFixture(t);
  replaceDirectUploadCode(obsoleteFixtureRoot, argvDirectUpload);
  appendToGettingStarted(
    obsoleteFixtureRoot,
    "No proof of work step is required.",
  );

  const negativeOnlyResult = runChecker(obsoleteFixtureRoot);
  assert.equal(negativeOnlyResult.status, 0, negativeOnlyResult.stderr);
  assert.doesNotMatch(
    negativeOnlyResult.stderr,
    /obsolete proof of work guidance/,
  );

  appendToGettingStarted(
    obsoleteFixtureRoot,
    "Solve the proof of work before registering.",
  );
  const obsoleteResult = runChecker(obsoleteFixtureRoot);
  assert.equal(obsoleteResult.status, 1);
  assert.match(obsoleteResult.stderr, /obsolete proof of work guidance/);

  const contrastFixtureRoot = makeSkillsFixture(t);
  replaceDirectUploadCode(contrastFixtureRoot, argvDirectUpload);
  replaceInGettingStarted(
    contrastFixtureRoot,
    "No existing account, API key, challenge or proof of work step is required.",
    "No API key is required, but proof of work is required before registering.",
  );

  const contrastResult = runChecker(contrastFixtureRoot);
  assert.equal(contrastResult.status, 1);
  assert.match(contrastResult.stderr, /obsolete proof of work guidance/);

  const wrongSubjectFixtureRoot = makeSkillsFixture(t);
  replaceDirectUploadCode(wrongSubjectFixtureRoot, argvDirectUpload);
  replaceInGettingStarted(
    wrongSubjectFixtureRoot,
    "No existing account, API key, challenge or proof of work step is required.",
    "No API key is required, and proof of work is required before registering.",
  );

  const wrongSubjectResult = runChecker(wrongSubjectFixtureRoot);
  assert.equal(wrongSubjectResult.status, 1);
  assert.match(wrongSubjectResult.stderr, /obsolete proof of work guidance/);
});

test("accepts a direct attachment upload using fenced stdin curl config", (t) => {
  const fixtureRoot = makeSkillsFixture(t);

  const result = runChecker(fixtureRoot);
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(
    result.stderr,
    /missing Direct HTTP Sending direct upload curl example/,
  );
});

test("requires complete command-local direct attachment upload evidence", (t) => {
  const missingExample =
    /missing Direct HTTP Sending direct upload curl example/;
  const missingContentLength =
    /Direct HTTP Sending upload example must include Content-Length/;
  const mutations = [
    {
      name: "only Content-Length is missing",
      expected: missingContentLength,
      rejected: missingExample,
      apply: (fixtureRoot) =>
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace('header = "Content-Length: $SIZE_BYTES"\n', ""),
        ),
    },
    {
      name: "Content-Length appears only in prose and another curl example",
      expected: missingContentLength,
      rejected: missingExample,
      apply: (fixtureRoot) => {
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace('header = "Content-Length: $SIZE_BYTES"\n', ""),
        );
        const skillPath = path.join(
          fixtureRoot,
          "skills/qubrics-attachments/SKILL.md",
        );
        const skillText = readFileSync(skillPath, "utf8");
        writeFileSync(
          skillPath,
          `${skillText}\nA different example uses a Content-Length header.\n\n` +
            "```bash\n" +
            'curl -X POST "https://example.invalid/upload" \\\n' +
            '  -H "Content-Length: $SIZE_BYTES" \\\n' +
            "  --data-binary @./report.pdf\n" +
            "```\n",
        );
      },
    },
    {
      name: "Content-Length appears only inside another named header",
      expected: missingContentLength,
      rejected: missingExample,
      apply: (fixtureRoot) =>
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace(
            'header = "Content-Length: $SIZE_BYTES"',
            'header = "X-Upload-Note: Content-Length: $SIZE_BYTES"',
          ),
        ),
    },
    {
      name: "the endpoint appears only inside a header",
      expected: missingExample,
      rejected: missingContentLength,
      apply: (fixtureRoot) =>
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace(
            'url = "https://api.qubrics.com/v1/emails/attachments?filename=report.pdf&content_type=application/pdf"',
            'header = "X-Upload-URL: https://api.qubrics.com/v1/emails/attachments?filename=report.pdf"',
          ),
        ),
    },
    {
      name: "POST is missing",
      expected: missingExample,
      rejected: missingContentLength,
      apply: (fixtureRoot) =>
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace('request = "POST"', 'request = "GET"'),
        ),
    },
    {
      name: "the direct endpoint is missing",
      expected: missingExample,
      rejected: missingContentLength,
      apply: (fixtureRoot) =>
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace(
            "https://api.qubrics.com/v1/emails/attachments?",
            "https://api.qubrics.com/v1/emails/attachment-uploads?",
          ),
        ),
    },
    {
      name: "the binary body is missing",
      expected: missingExample,
      rejected: missingContentLength,
      apply: (fixtureRoot) =>
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace("--data-binary @./report.pdf", "--data @./report.pdf"),
        ),
    },
    {
      name: "binary-body text appears only inside a header value",
      expected: missingExample,
      rejected: missingContentLength,
      apply: (fixtureRoot) =>
        mutateDirectUploadCode(fixtureRoot, (code) =>
          code.replace(
            "--data-binary @./report.pdf <<CURL_CONFIG",
            '--header "X-Upload-Note: --data-binary @./report.pdf" <<CURL_CONFIG',
          ),
        ),
    },
  ];

  for (const mutation of mutations) {
    const fixtureRoot = makeSkillsFixture(t);
    mutation.apply(fixtureRoot);

    const result = runChecker(fixtureRoot);
    assert.equal(result.status, 1, mutation.name);
    assert.match(result.stderr, mutation.expected, mutation.name);
    assert.doesNotMatch(result.stderr, mutation.rejected, mutation.name);
  }
});

test("accepts both TS package identities while retaining both renamed CLI launchers", (t) => {
  const fixture = makeContractFixture(t);
  const packages = ["sdk", "sending", "mailbox", "management", "cli"];
  const cliPath = path.join(fixture.sdkRoot, "packages/ts/cli/package.json");

  for (const scope of ["sendmux", "qubrics"]) {
    for (const name of packages) {
      mutateJson(
        path.join(fixture.sdkRoot, `packages/ts/${name}/package.json`),
        (pkg) => {
          pkg.name = `@${scope}/${name}`;
          if (name === "cli") {
            pkg.bin = { qubrics: "./bin/run.js", sendmux: "./bin/sendmux.js" };
          }
        },
      );
    }
    const result = runFixtureChecker(fixture);
    assert.equal(result.status, 0, result.stderr);
  }

  mutateJson(cliPath, (pkg) => {
    delete pkg.bin.qubrics;
  });
  const missingPrimary = runFixtureChecker(fixture);
  assert.equal(missingPrimary.status, 1);
  assert.match(missingPrimary.stderr, /CLI package missing bin.qubrics/);

  mutateJson(cliPath, (pkg) => {
    pkg.bin.qubrics = "./bin/run.js";
    delete pkg.bin.sendmux;
  });
  const missingLegacy = runFixtureChecker(fixture);
  assert.equal(missingLegacy.status, 1);
  assert.match(missingLegacy.stderr, /CLI package missing bin.sendmux/);

  mutateJson(cliPath, (pkg) => {
    pkg.bin.sendmux = "./bin/sendmux.js";
    pkg.name = "@other/cli";
  });
  const unknownName = runFixtureChecker(fixture);
  assert.equal(unknownName.status, 1);
  assert.match(
    unknownName.stderr,
    /expected name @sendmux\/cli or @qubrics\/cli, found @other\/cli/,
  );
});

test("rejects a stale v2 Go module after accepting the v3 producer", (t) => {
  const fixture = makeContractFixture(t);
  const goMod = path.join(fixture.sdkRoot, "go/go.mod");
  writeFileSync(goMod, readFileSync(goMod, "utf8").replace(/^module\s+\S+/m, "module sendmux.ai/go/v3"));
  const baseline = runFixtureChecker(fixture);
  assert.equal(baseline.status, 0, baseline.stderr);

  replaceFixtureText(
    path.join(fixture.sdkRoot, "go/go.mod"),
    "module sendmux.ai/go/v3",
    "module sendmux.ai/go/v2",
  );
  const staleModule = runFixtureChecker(fixture);
  assert.equal(staleModule.status, 1);
  assert.match(
    staleModule.stderr,
    /Go module expected sendmux\.ai\/go\/v3, found sendmux\.ai\/go\/v2\n/,
  );
  replaceFixtureText(goMod, "module sendmux.ai/go/v2", "module qubrics.com/go/v4");
  const renamedModule = runFixtureChecker(fixture);
  assert.equal(renamedModule.status, 0, renamedModule.stderr);
  replaceFixtureText(goMod, "module qubrics.com/go/v4", "module qubrics.com/go/v3");
  const staleRenamed = runFixtureChecker(fixture);
  assert.equal(staleRenamed.status, 1);
  assert.match(staleRenamed.stderr, /Go module expected qubrics\.com\/go\/v4, found qubrics\.com\/go\/v3\n/);
});

test("rejects substring matches for sync fields", (t) => {
  const escaped = [];
  for (const surface of ["messages", "folders", "threads"]) {
    const fixture = makeContractFixture(t);
    const baseline = runFixtureChecker(fixture);
    assert.equal(baseline.status, 0, baseline.stderr);
    const field = `data.types.${surface}.new_state`;
    replaceFixtureText(
      path.join(fixture.skillsRoot, "skills/qubrics-token-efficient-usage/SKILL.md"),
      field,
      `${field}_extra`,
    );
    const result = runFixtureChecker(fixture);
    if (result.status === 0) escaped.push(`sync field: ${surface}`);
    else {
      assert.equal(result.status, 1, result.stderr);
      assert.match(result.stderr, /typed multi-resource sync guidance drift/);
    }
  }
  assert.deepEqual(
    escaped,
    [],
    "Different values must not pass as exact contract values",
  );
});

test("rejects retired MCP tools, the retired local MCP package and unknown execute operations", (t) => {
  const baselineRoot = makeSkillsFixture(t);
  const baseline = runChecker(baselineRoot);
  assert.equal(baseline.status, 0, baseline.stderr);

  for (const [text, diagnostic] of [
    ["Call `mailbox_search_message_snippets` first.", /names retired MCP tool mailbox_search_message_snippets/],
    ["Call `qubrics_sending_send_email`.", /names retired MCP tool qubrics_sending_send_email/],
    ["Run `pip install qubrics-mcp`.", /names retired local MCP package or setting qubrics-mcp\b/],
    ["Run `qubrics-mcp-mailbox`.", /names retired local MCP package or setting qubrics-mcp-mailbox/],
    ["Set `QUBRICS_MCP_SURFACES`.", /names retired local MCP package or setting QUBRICS_MCP_SURFACES/],
    ['execute {"endpoint_id": "mailboxWaitForMessage"}', /names unknown operation mailboxWaitForMessage/],
  ]) {
    const fixtureRoot = makeSkillsFixture(t);
    appendToGettingStarted(fixtureRoot, text);
    const result = runChecker(fixtureRoot);
    assert.equal(result.status, 1, text);
    assert.match(result.stderr, diagnostic, text);
  }
});

test("requires the two-tool hosted MCP setup guidance", (t) => {
  for (const [current, replacement, diagnostic] of [
    ["exactly two tools", "two tools", /missing hosted MCP exactly two tools guidance/],
    ["`endpoint_id`", "`id`", /missing hosted MCP execute endpoint_id input guidance/],
  ]) {
    const fixtureRoot = makeSkillsFixture(t);
    replaceFixtureText(
      path.join(fixtureRoot, "skills/qubrics-mcp-setup/SKILL.md"),
      current,
      replacement,
    );
    const result = runChecker(fixtureRoot);
    assert.equal(result.status, 1, current);
    assert.match(result.stderr, diagnostic, current);
  }
});

test("derives CLI surface counts separately from the generated operations manifest", (t) => {
  const fixture = makeContractFixture(t);
  const baseline = runFixtureChecker(fixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  const operationsPath = path.join(
    fixture.sdkRoot,
    "packages/ts/cli/src/generated/operations.ts",
  );
  const operations = readFileSync(operationsPath, "utf8");
  const mutated = operations.replace(
    '"surface": "management"',
    '"surface": "other"',
  );
  assert.notEqual(mutated, operations, "Management operation must exist");
  writeFileSync(operationsPath, mutated);

  const result = runFixtureChecker(fixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /CLI Management command count guidance drift/);
  assert.doesNotMatch(result.stderr, /MCP tool catalogue count guidance drift/);
});

test("counts CLI surfaces without executing the generated operations manifest", (t) => {
  const fixture = makeContractFixture(t);
  const operationsPath = path.join(
    fixture.sdkRoot,
    "packages/ts/cli/src/generated/operations.ts",
  );
  const sentinel = "drift checker executed the generated operations manifest";
  replaceFixtureText(
    operationsPath,
    "export const operations = {",
    `export const operations = (process.stderr.write(${JSON.stringify(`${sentinel}\n`)}), {`,
  );
  replaceFixtureText(
    operationsPath,
    "} as const satisfies",
    "}) as const satisfies",
  );

  const result = runFixtureChecker(fixture);
  assert.doesNotMatch(
    result.stderr,
    new RegExp(sentinel),
    "the checker must read the manifest as text instead of executing it",
  );
  assert.equal(result.status, 0, result.stderr);
});

test("guards the documented sync, SDK envelope, throwing, and recipient semantics", (t) => {
  const skillPath = (fixture, skillName) =>
    path.join(fixture.skillsRoot, `skills/${skillName}/SKILL.md`);
  const mutations = [
    {
      name: "typed multi-resource selection",
      diagnostic: /typed multi-resource sync guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-token-efficient-usage"),
          "  --query types=messages,folders,threads \\",
          "  --query limit=3 \\",
        ),
    },
    {
      name: "typed resource continuation",
      diagnostic: /typed continuation guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-token-efficient-usage"),
          "set `NEXT_MESSAGES_STATE` from its `data.types.messages.new_state`, and repeat only while that same latest response's `data.types.messages.has_more` is true",
          "set `NEXT_MESSAGES_STATE` from its `data.new_state`, and repeat only while that same latest response's `data.has_more` is true",
        ),
    },
    {
      name: "delta continuation never uses a cursor",
      diagnostic: /typed continuation guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-token-efficient-usage"),
          "set `NEXT_MESSAGES_STATE` from its `data.types.messages.new_state`, and repeat only while that same latest response's `data.types.messages.has_more` is true",
          "set `NEXT_MESSAGES_STATE` from its `pagination.next_cursor`, and repeat only while that same latest response's `data.types.messages.has_more` is true",
        ),
    },
    {
      name: "filtered sync state",
      diagnostic: /filtered sync guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-token-efficient-usage"),
          "set `QUERY_STATE` from its `data.new_query_state`, and continue with the same filters only while that same latest response's `data.has_more` is true",
          "set `QUERY_STATE` from its `data.new_state`, and continue with the same filters only while that same latest response's `data.types.messages.has_more` is true",
        ),
    },
    {
      name: "list pagination remains distinct from delta state",
      diagnostic: /list pagination guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-token-efficient-usage"),
          "map the returned `pagination.next_cursor` to the next `cursor` input",
          "map the returned `data.next_cursor` to the next `cursor` input",
        ),
    },
    {
      name: "single-send SDK envelope",
      diagnostic: /Sending SDK response envelope guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-send-email"),
          "response.data.data.message_id, response.data.data.status",
          "response.data.info.message_id, response.data.info.status",
        ),
    },
    {
      name: "batch-send SDK envelope",
      diagnostic: /Sending SDK response envelope guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-send-email"),
          "response.data.data.results",
          "response.data.info.results",
        ),
    },
    {
      name: "single-send throwOnError",
      diagnostic: /throwOnError guidance drift/,
      apply: (fixture) => {
        const filePath = skillPath(fixture, "qubrics-send-email");
        const text = readFileSync(filePath, "utf8");
        const updated = text.replace("  throwOnError: true,", "  throwOnError: false,");
        assert.notEqual(updated, text);
        writeFileSync(filePath, updated);
      },
    },
    {
      name: "batch-send throwOnError",
      diagnostic: /throwOnError guidance drift/,
      apply: (fixture) => {
        const filePath = skillPath(fixture, "qubrics-send-email");
        const text = readFileSync(filePath, "utf8");
        const first = text.indexOf("  throwOnError: true,");
        const second = text.indexOf("  throwOnError: true,", first + 1);
        assert.notEqual(second, -1);
        writeFileSync(
          filePath,
          `${text.slice(0, second)}  throwOnError: false,${text.slice(second + "  throwOnError: true,".length)}`,
        );
      },
    },
    {
      name: "OpenAPI-spec throwOnError",
      diagnostic: /throwOnError guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-getting-started"),
          "sendingGetOpenApiSpec({ client, throwOnError: true })",
          "sendingGetOpenApiSpec({ client, throwOnError: false })",
        ),
    },
    {
      name: "per-field recipient maximum",
      diagnostic: /Sending recipient bounds guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-send-email"),
          "max 49 each and subject to 50 total",
          "max 50 each and subject to 50 total",
        ),
    },
    {
      name: "combined recipient maximum",
      diagnostic: /Sending recipient bounds guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-send-email"),
          "max 49 each and subject to 50 total",
          "max 49 each and subject to 51 total",
        ),
    },
    {
      name: "batch maximum remains distinct",
      diagnostic: /Sending recipient bounds guidance drift/,
      apply: (fixture) =>
        replaceFixtureText(
          skillPath(fixture, "qubrics-send-email"),
          "A `messages[]` body with up to 100 independently confirmed messages.",
          "A `messages[]` body with up to 101 independently confirmed messages.",
        ),
    },
  ];

  for (const mutation of mutations) {
    const fixture = makeContractFixture(t);
    const baseline = runFixtureChecker(fixture);
    assert.equal(baseline.status, 0, `${mutation.name} baseline: ${baseline.stderr}`);
    mutation.apply(fixture);
    const result = runFixtureChecker(fixture);
    assert.equal(result.status, 1, mutation.name);
    assert.match(result.stderr, mutation.diagnostic, mutation.name);
  }
});

test("validates the documented management:create-mailbox-key JSON body against OpenAPI", (t) => {
  const wrongFieldFixture = makeContractFixture(t);
  let baseline = runFixtureChecker(wrongFieldFixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  const wrongFieldPath = path.join(
    wrongFieldFixture.skillsRoot,
    "skills/qubrics-management/SKILL.md",
  );
  replaceFixtureText(
    wrongFieldPath,
    '--body \'{"app_name":"agent-runtime"}\'',
    '--body \'{"name":"agent-runtime"}\'',
  );
  let result = runFixtureChecker(wrongFieldFixture);
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /management:create-mailbox-key request body missing required field app_name/,
  );
  assert.match(
    result.stderr,
    /management:create-mailbox-key request body uses unsupported field name/,
  );

  const missingLabelFixture = makeContractFixture(t);
  baseline = runFixtureChecker(missingLabelFixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  replaceFixtureText(
    path.join(
      missingLabelFixture.skillsRoot,
      "skills/qubrics-management/SKILL.md",
    ),
    '--body \'{"app_name":"agent-runtime"}\'',
    "--body '{}'",
  );
  result = runFixtureChecker(missingLabelFixture);
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /management:create-mailbox-key request body missing required field app_name/,
  );
  assert.doesNotMatch(result.stderr, /request body uses unsupported field/);
});

test("requires authenticated SDK clients and response envelopes at dereference sites", (t) => {
  const missingClientFixture = makeContractFixture(t);
  let baseline = runFixtureChecker(missingClientFixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  replaceFixtureText(
    path.join(
      missingClientFixture.skillsRoot,
      "skills/qubrics-token-efficient-usage/SKILL.md",
    ),
    "const result = await managementGetEmailLog({\n  client,\n  path:",
    "const result = await managementGetEmailLog({\n  path:",
  );
  let result = runFixtureChecker(missingClientFixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /conditional Management SDK client guidance drift/);

  const wrongEnvelopeFixture = makeContractFixture(t);
  baseline = runFixtureChecker(wrongEnvelopeFixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  replaceFixtureText(
    path.join(
      wrongEnvelopeFixture.skillsRoot,
      "skills/qubrics-mailbox-agent/SKILL.md",
    ),
    "snippets.data.data.snippets.map",
    "snippets.data.snippets.map",
  );
  result = runFixtureChecker(wrongEnvelopeFixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Mailbox snippet SDK response guidance drift/);

  const nonThrowingFixture = makeContractFixture(t);
  baseline = runFixtureChecker(nonThrowingFixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  const mailboxAgentPath = path.join(
    nonThrowingFixture.skillsRoot,
    "skills/qubrics-mailbox-agent/SKILL.md",
  );
  const mailboxAgentText = readFileSync(mailboxAgentPath, "utf8");
  const nonThrowingText = mailboxAgentText.replace(
    /(const snippets = await mailboxSearchMessageSnippets\(\{[\s\S]*?)  throwOnError: true,([\s\S]*?\n\}\);)/,
    "$1  throwOnError: false,$2",
  );
  assert.notEqual(nonThrowingText, mailboxAgentText);
  writeFileSync(mailboxAgentPath, nonThrowingText);
  result = runFixtureChecker(nonThrowingFixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Mailbox snippet throwOnError guidance drift/);

  const unguardedEmptyFixture = makeContractFixture(t);
  baseline = runFixtureChecker(unguardedEmptyFixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  replaceFixtureText(
    path.join(
      unguardedEmptyFixture.skillsRoot,
      "skills/qubrics-mailbox-agent/SKILL.md",
    ),
    "if (ids.length > 0) {",
    "if (ids.length >= 0) {",
  );
  result = runFixtureChecker(unguardedEmptyFixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Mailbox snippet empty-result guard guidance drift/);

  const undefinedHeadersFixture = makeContractFixture(t);
  baseline = runFixtureChecker(undefinedHeadersFixture);
  assert.equal(baseline.status, 0, baseline.stderr);
  replaceFixtureText(
    path.join(
      undefinedHeadersFixture.skillsRoot,
      "skills/qubrics-token-efficient-usage/SKILL.md",
    ),
    'headers: priorEtag ? { "If-None-Match": priorEtag } : {},',
    'headers: priorEtag ? { "If-None-Match": priorEtag } : undefined,',
  );
  result = runFixtureChecker(undefinedHeadersFixture);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /conditional Management SDK headers guidance drift/);
});
