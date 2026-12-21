#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");

if (process.argv.length > 2) {
  try {
    const { main } = await import("./skill-compatibility.mjs");
    main();
  } catch (error) {
    console.error(`Skill compatibility failed: ${error.message}`);
    process.exit(1);
  }
  process.exit(0);
}

const skillsRoot = process.env.SENDMUX_SKILLS_ROOT || repoRoot;
const docsRoot =
  process.env.SENDMUX_DOCS || "/Users/rj/Desktop/GIT-REPOS/sendmux-docs";
const sdkRoot =
  process.env.SENDMUX_SDK || "/Users/rj/Desktop/GIT-REPOS/sendmux-sdk";
const appOpenApi =
  process.env.SENDMUX_APP_OPENAPI || path.join(docsRoot, "openapi-app.json");
const sendingOpenApi =
  process.env.SENDMUX_SENDING_OPENAPI ||
  path.join(docsRoot, "openapi-sending.json");

const expectedSkills = [
  "qubrics-agent-email-inbox",
  "qubrics-email-for-ai-agents",
  "qubrics-cli",
  "qubrics-attachments",
  "qubrics-email-for-agents",
  "qubrics-getting-started",
  "qubrics-mailbox-agent",
  "qubrics-management",
  "qubrics-mcp-setup",
  "qubrics-send-email",
  "qubrics-token-efficient-usage",
  "qubrics-gateway",
];

const requiredSendingPaths = [
  ["post", "/emails/attachment-uploads"],
  ["put", "/emails/attachment-uploads/{upload_id}"],
  ["post", "/emails/attachments"],
  ["get", "/emails/attachments/{attachment_id}"],
  ["post", "/emails/send"],
  ["post", "/emails/send/batch"],
];

const requiredMailboxPaths = [
  ["get", "/mailbox/drafts"],
  ["post", "/mailbox/drafts"],
  ["get", "/mailbox/drafts/{draftId}"],
  ["patch", "/mailbox/drafts/{draftId}"],
  ["delete", "/mailbox/drafts/{draftId}"],
  ["post", "/mailbox/drafts/{draftId}/send"],
  ["patch", "/mailbox/drafts/{draftId}/schedule"],
  ["post", "/mailbox/messages/{message_id}/attachments/{attachment_id}/text"],
  ["get", "/mailbox/messages/{message_id}/attachments/{attachment_id}/text"],
  ["post", "/mailbox/attachments:upload"],
  ["get", "/mailbox/messages/{message_id}/attachments/{attachment_id}"],
  ["post", "/mailbox/attachment-uploads"],
  ["post", "/mailbox/messages:batch-get"],
  ["post", "/mailbox/messages:batch-update"],
  ["post", "/mailbox/messages:batch-delete"],
  ["get", "/mailbox/messages/count"],
  ["get", "/mailbox/messages/query-changes"],
  ["get", "/mailbox/messages/search-snippets"],
  ["get", "/mailbox/changes"],
  ["get", "/mailbox/events"],
  ["get", "/mailbox/folders/changes"],
  ["get", "/mailbox/folders/query-changes"],
];

/* Hosted MCP offers exactly two tools, search and execute (qubrics/qubrics#1392, spec A57). */
const hostedMcpSetupGuidance = [
  ["hosted resource", /https:\/\/mcp\.qubrics\.com\/mcp/],
  ["exactly two tools", /exactly two tools/i],
  ["search tool", /`search`/],
  ["execute tool", /`execute`/],
  ["search query input", /`query`/],
  ["search detail input", /`detail`/],
  ["execute endpoint_id input", /`endpoint_id`/],
  ["execute params input", /`params`/],
];
// Retired per-operation MCP tool names (local and qubrics_-prefixed hosted forms), the retired
// local MCP package and its per-surface settings.
const retiredMcpTools = [
  "mailbox_batch_delete_messages", "mailbox_batch_get_messages", "mailbox_batch_update_messages",
  "mailbox_control_draft_schedule", "mailbox_count_messages", "mailbox_create_draft",
  "mailbox_delete_draft", "mailbox_get_attachment", "mailbox_get_attachment_text",
  "mailbox_get_changes", "mailbox_get_connection", "mailbox_get_draft", "mailbox_get_identity",
  "mailbox_get_me", "mailbox_get_message", "mailbox_get_sender_choices", "mailbox_get_session",
  "mailbox_get_thread", "mailbox_list_body", "mailbox_list_content", "mailbox_list_drafts",
  "mailbox_list_folders", "mailbox_list_granted_mailboxes", "mailbox_list_identities",
  "mailbox_list_messages", "mailbox_list_thread_messages", "mailbox_list_threads",
  "mailbox_read_attachment", "mailbox_request_attachment_text", "mailbox_search_message_snippets",
  "mailbox_send_draft", "mailbox_send_message", "mailbox_update_draft", "mailbox_update_identity",
  "mailbox_upload_attachment", "mailbox_wait_for_message", "management_check_mailbox_availability",
  "management_create_domain", "management_create_mailbox", "management_create_mailbox_key",
  "management_create_webhook", "management_delete_mailbox_key", "management_get_connection",
  "management_get_domain", "management_get_domain_zone_file", "management_get_email_log",
  "management_get_email_metrics", "management_get_mailbox", "management_get_mailbox_cost_usage",
  "management_get_spend_summary", "management_list_domains", "management_list_email_logs",
  "management_list_mailboxes", "management_list_webhooks", "management_resume_mailbox",
  "management_suspend_mailbox", "management_test_webhook", "management_update_mailbox",
  "management_verify_domain", "sending_create_attachment_upload", "sending_get_attachment",
  "sending_get_connection", "sending_send_email", "sending_send_email_batch",
  "sending_upload_attachment",
];
const retiredMcpToolName = new RegExp(`\\b(?:qubrics_)?(?:${retiredMcpTools.join("|")})\\b`, "g");
const retiredMcpPackage = /\b(?:qubrics|sendmux)-mcp(?:-(?:mailbox|management|sending|hosted))?(?![\w-])|\b(?:QUBRICS|SENDMUX)_(?:MCP_[A-Z_]+|(?:MAILBOX|MANAGEMENT|SENDING)_API_KEY)\b/g;
// An operation id written as code or as an execute endpoint_id; both equal a public OpenAPI operationId.
const operationIdToken = /(?:`|"endpoint_id":\s*")((?:mailbox|management|sending)[A-Z][A-Za-z]+)(?=[`"])/g;

const allowedSkillOnlyEnv = new Set(["QUBRICS_INT_KEY", "QUBRICS_ROOT_KEY", "QUBRICS_MBX_KEY", "SENDMUX_ROOT_KEY", "SENDMUX_MBX_KEY"]);

const tsPackages = {
  "packages/ts/sdk/package.json": ["@sendmux/sdk", "@qubrics/sdk"],
  "packages/ts/sending/package.json": ["@sendmux/sending", "@qubrics/sending"],
  "packages/ts/mailbox/package.json": ["@sendmux/mailbox", "@qubrics/mailbox"],
  "packages/ts/management/package.json": ["@sendmux/management", "@qubrics/management"],
  "packages/ts/cli/package.json": ["@sendmux/cli", "@qubrics/cli"],
};

const phpPackages = {
  "packages/php/sdk/composer.json": "qubrics/sdk",
  "packages/php/sending/composer.json": "qubrics/sending",
  "packages/php/mailbox/composer.json": "qubrics/mailbox",
  "packages/php/management/composer.json": "qubrics/management",
};

const pythonPackages = {
  "packages/python/sdk/pyproject.toml": ["sendmux-sdk", "qubrics-sdk"],
  "packages/python/sending/pyproject.toml": ["sendmux-sending", "qubrics-sending"],
  "packages/python/mailbox/pyproject.toml": ["sendmux-mailbox", "qubrics-mailbox"],
  "packages/python/management/pyproject.toml": ["sendmux-management", "qubrics-management"],
};

const rubyPackages = Object.fromEntries(
  ["sdk", "sending", "mailbox", "management"].map((component) => {
    const directory = `packages/ruby/${component}`;
    const name = existsSync(fullPath(sdkRoot, `${directory}/qubrics-${component}.gemspec`))
      ? `qubrics-${component}` : `sendmux-${component}`;
    return [`${directory}/${name}.gemspec`, name];
  }),
);

const requiredCorpusTokens = [
  ["root key prefix", /smx_root_/],
  ["mailbox key prefix", /smx_mbx_/],
  ["idempotency header", /Idempotency-Key/],
  ["If-Match header", /If-Match/],
  ["If-None-Match header", /If-None-Match/],
  ["ETag header", /ETag/],
  ["cursor pagination", /pagination\.next_cursor|cursor pagination|next_cursor/],
  ["CLI package", /@qubrics\/cli/],
  ["CLI binary", /\bqubrics\b/],
  ["agent registration command", /agent:register/],
  ["agent owner invite command", /agent:invite-owner/],
  ["durable agent read access", /durable[^\n.]*read|read[^\n.]*without an expiry/i],
  ["owner-gated agent sending", /owner[^\n.]*approv[^\n.]*(?:send|sending)|send[^\n.]*owner[^\n.]*approv/i],
  ["Sending TS package", /@qubrics\/sending/],
  ["Mailbox TS package", /@qubrics\/mailbox/],
  ["Management TS package", /@qubrics\/management/],
  ["hosted MCP server", /https:\/\/mcp\.qubrics\.com\/mcp/],
  ["MCP search tool", /`search`/],
  ["MCP execute tool", /`execute`/],
  ["execute endpoint_id", /endpoint_id/],
  ["API host", /https:\/\/api\.qubrics\.com\/v1\//],
  ["batch send operation", /sendingSendEmailBatch/],
  ["mailbox count operation", /mailboxCountMessages/],
  ["mailbox snippets operation", /mailboxSearchMessageSnippets/],
  ["mailbox batch-get operation", /mailboxBatchGetMessages/],
  ["mailbox changes operation", /mailboxGetChanges/],
  ["attachment skill", /qubrics-attachments/],
  ["mailbox upload intent operation", /mailboxCreateAttachmentUpload/],
  ["management create domain operation", /managementCreateDomain/],
  ["management create mailbox key operation", /managementCreateMailboxKey/],
  ["sending upload intent operation", /sendingCreateAttachmentUpload/],
  ["sending attachment upload endpoint", /\/emails\/attachments/],
  ["sending delegated upload endpoint", /\/emails\/attachment-uploads/],
];

const allowedNegativeProofOfWorkGuidance =
  /\bno\s+(?:existing account,\s*)?(?:API key,\s*)?(?:challenge\s+or\s+)?(?:proof_of_work|proof-of-work|proof of work)(?:\s+step)?\s+is\s+(?:required|needed)\b|\b(?:proof_of_work|proof-of-work|proof of work)\b:\*{0,2}\s*neither\s+(?:step|one)\s+is\s+(?:required|needed)\b/gi;

const forbiddenAgentOnboardingPatterns = [
  ["ALTCHA", /\bALTCHA\b/i],
  ["registration challenge", /\/identity\/challenge|registration challenge/i],
  [
    "proof of work",
    /proof_of_work|proof-of-work|proof of work/i,
    allowedNegativeProofOfWorkGuidance,
  ],
  ["identity assertion", /identity_assertion|identity assertion/i],
  ["claim token", /claim_token|claim token/i],
  ["pre-claim credential", /pre-claim/i],
  ["runtime auth instructions", /\/auth\.md/i],
];

const failures = [];

function fail(message) {
  failures.push(message);
}

function fullPath(root, relativePath) {
  return path.join(root, relativePath);
}

function readText(filePath) {
  if (!existsSync(filePath)) {
    fail(`Missing file: ${filePath}`);
    return "";
  }
  return readFileSync(filePath, "utf8");
}

function readJson(filePath) {
  const text = readText(filePath);
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (error) {
    fail(`Invalid JSON in ${filePath}: ${error.message}`);
    return null;
  }
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compareSets(label, actual, expected) {
  const actualSet = new Set(actual);
  const expectedSet = new Set(expected);
  const missing = expected.filter((item) => !actualSet.has(item));
  const extra = actual.filter((item) => !expectedSet.has(item));

  if (missing.length > 0) {
    fail(`${label} missing: ${missing.join(", ")}`);
  }
  if (extra.length > 0) {
    fail(`${label} has unexpected entries: ${extra.join(", ")}`);
  }
}

function containsInOrder(text, values) {
  if (!Array.isArray(values)) return false;
  let offset = 0;
  for (const value of values) {
    const literal = escapeRegExp(String(value));
    const pattern = typeof value === "number"
      ? `(?<![\\w.,+-])${literal}(?!\\w|[.,]\\d|-[\\d.])`
      : `(?<![\\w.+-])${literal}(?![\\w+-]|\\.[\\w])`;
    const matcher = new RegExp(pattern, "g");
    matcher.lastIndex = offset;
    const match = matcher.exec(text);
    if (!match) return false;
    offset = matcher.lastIndex;
  }
  return true;
}

function textBetween(text, start, end) {
  const startIndex = text.indexOf(start);
  if (startIndex === -1) return "";
  const endIndex = text.indexOf(end, startIndex + start.length);
  return endIndex === -1 ? text.slice(startIndex) : text.slice(startIndex, endIndex);
}

function assertSyncGuidance() {
  const text = readText(
    fullPath(skillsRoot, "skills/qubrics-token-efficient-usage/SKILL.md"),
  );
  const broad = textBetween(
    text,
    "Broad mailbox sync:",
    "For a message-only continuation",
  );
  if (
    !/```bash[\s\S]*?qubrics mailbox:get-changes[\s\S]*?--query types=messages,folders,threads/.test(
      broad,
    ) ||
    !containsInOrder(broad, [
      "data.types.messages.new_state",
      "data.types.folders.new_state",
      "data.types.threads.new_state",
    ])
  ) {
    fail("typed multi-resource sync guidance drift");
  }

  const continuation = textBetween(
    text,
    "For a message-only continuation",
    "Filtered message sync:",
  );
  if (
    !continuation.includes("--query types=messages") ||
    !continuation.includes("data.types.messages.new_state") ||
    !continuation.includes("data.types.messages.has_more") ||
    /next_cursor/.test(continuation)
  ) {
    fail("typed continuation guidance drift");
  }

  const filtered = textBetween(
    text,
    "Filtered message sync:",
    "A polling-loop answer",
  );
  if (
    !filtered.includes("data.new_query_state") ||
    !filtered.includes("data.has_more") ||
    /next_cursor/.test(filtered)
  ) {
    fail("filtered sync guidance drift");
  }

  const listGuidance = text
    .split("\n")
    .find((line) => line.startsWith("- For filtered summary pages")) || "";
  if (
    !listGuidance.includes("pagination.next_cursor") ||
    !listGuidance.includes("next `cursor` input")
  ) {
    fail("list pagination guidance drift");
  }
}

// qubrics/qubrics#1301: live mailbox events route to the WebSocket helpers.
function assertLiveEventsGuidance() {
  for (const skill of ["qubrics-mailbox-agent", "qubrics-token-efficient-usage"]) {
    const row =
      readText(fullPath(skillsRoot, `skills/${skill}/SKILL.md`))
        .split("\n")
        .find((line) => /^\| (Live|Watch live) mailbox events/.test(line)) || "";
    if (
      !row.includes("mailbox:stream-events --socket") ||
      !row.includes("connectMailboxEvents") ||
      !row.includes("last_event_id")
    ) {
      fail(`${skill}: live mailbox events guidance drift`);
    }
  }
}

function assertSdkExampleGuidance() {
  const sendingText = readText(
    fullPath(skillsRoot, "skills/qubrics-send-email/SKILL.md"),
  );
  const gettingStartedText = readText(
    fullPath(skillsRoot, "skills/qubrics-getting-started/SKILL.md"),
  );
  const sdkSection = textBetween(
    sendingText,
    "## TypeScript SDK",
    "## Direct HTTP",
  );
  const singleExample = textBetween(sdkSection, "One email:", "Batch:");
  const batchExample = textBetween(sdkSection, "Batch:", "## Direct HTTP");
  const openApiExample = textBetween(
    gettingStartedText,
    "sendingGetOpenApiSpec",
    "## Error handling",
  );

  if (
    !singleExample.includes("response.data.data.message_id") ||
    !singleExample.includes("response.data.data.status") ||
    !batchExample.includes("response.data.data.results") ||
    !openApiExample.includes("response.data.info")
  ) {
    fail("Sending SDK response envelope guidance drift");
  }
  if (
    !singleExample.includes("throwOnError: true") ||
    !batchExample.includes("throwOnError: true") ||
    !openApiExample.includes("throwOnError: true")
  ) {
    fail("throwOnError guidance drift");
  }
}

function assertRecipientBounds() {
  const sendingSpec = readJson(sendingOpenApi);
  const sendRequest = sendingSpec?.components?.schemas?.EmailSendRequest;
  const batchRequest = sendingSpec?.components?.schemas?.BatchSendRequest;
  const ccMaximum = sendRequest?.properties?.cc?.maxItems;
  const bccMaximum = sendRequest?.properties?.bcc?.maxItems;
  const combinedMatches = [
    sendRequest?.properties?.cc?.description,
    sendRequest?.properties?.bcc?.description,
  ].map((description) => String(description || "").match(/subject to (\d+) total/i));
  const combinedMaximum = Number(combinedMatches[0]?.[1]);
  const batchMaximum = batchRequest?.properties?.messages?.maxItems;
  const sendEmailText = readText(
    fullPath(skillsRoot, "skills/qubrics-send-email/SKILL.md"),
  );

  if (
    !isPositiveInteger(ccMaximum) ||
    ccMaximum !== bccMaximum ||
    !isPositiveInteger(combinedMaximum) ||
    combinedMatches.some((match) => Number(match?.[1]) !== combinedMaximum) ||
    !isPositiveInteger(batchMaximum) ||
    !sendEmailText.includes(
      `max ${ccMaximum} each and subject to ${combinedMaximum} total`,
    ) ||
    !sendEmailText.includes(`up to ${batchMaximum} independently confirmed messages`)
  ) {
    fail("Sending recipient bounds guidance drift");
  }
}

function findOpenApiOperation(spec, operationId) {
  for (const pathItem of Object.values(spec?.paths || {})) {
    for (const operation of Object.values(pathItem || {})) {
      if (operation?.operationId === operationId) return operation;
    }
  }
  return null;
}

function resolveLocalSchema(spec, schema) {
  const reference = schema?.$ref;
  if (!reference?.startsWith("#/components/schemas/")) return schema;
  return spec?.components?.schemas?.[reference.split("/").at(-1)];
}

function assertManagementCreateMailboxKeyBody() {
  const appSpec = readJson(appOpenApi);
  const operation = findOpenApiOperation(appSpec, "managementCreateMailboxKey");
  const schema = operation?.requestBody?.content?.["application/json"]?.schema;
  if (!isObject(schema?.properties) || !Array.isArray(schema.required)) {
    fail("managementCreateMailboxKey OpenAPI request body is missing or unusable");
    return;
  }

  const managementText = readText(
    fullPath(skillsRoot, "skills/qubrics-management/SKILL.md"),
  );
  const bodyText = managementText.match(
    /qubrics management:create-mailbox-key[\s\S]{0,500}?--body\s+'([^']+)'/,
  )?.[1];
  let body;
  try {
    body = JSON.parse(bodyText);
  } catch {
    fail("management:create-mailbox-key example has missing or invalid JSON body");
    return;
  }
  if (!isObject(body)) {
    fail("management:create-mailbox-key example has missing or invalid JSON body");
    return;
  }

  for (const requiredField of schema.required) {
    if (!Object.hasOwn(body, requiredField)) {
      fail(
        `management:create-mailbox-key request body missing required field ${requiredField}`,
      );
    }
  }
  if (schema.additionalProperties === false) {
    for (const field of Object.keys(body)) {
      if (!Object.hasOwn(schema.properties, field)) {
        fail(
          `management:create-mailbox-key request body uses unsupported field ${field}`,
        );
      }
    }
  }
}

function assertAdjacentSdkExamples() {
  const tokenEfficientText = readText(
    fullPath(skillsRoot, "skills/qubrics-token-efficient-usage/SKILL.md"),
  );
  const conditionalRead = textBetween(
    tokenEfficientText,
    "For the first metadata-bearing read",
    "The terminal delivery statuses",
  );
  const conditionalCall = textBetween(
    conditionalRead,
    "managementGetEmailLog({",
    "if (result.response",
  );
  if (
    !conditionalRead.includes("createManagementClient") ||
    !conditionalRead.includes(
      "createManagementClient({ apiKey: process.env.QUBRICS_API_KEY! })",
    ) ||
    !conditionalCall.includes("client,")
  ) {
    fail("conditional Management SDK client guidance drift");
  }
  if (!conditionalCall.includes("throwOnError: false")) {
    fail("conditional Management SDK throwOnError guidance drift");
  }
  if (
    !conditionalCall.includes(
      'headers: priorEtag ? { "If-None-Match": priorEtag } : {},',
    )
  ) {
    fail("conditional Management SDK headers guidance drift");
  }

  const mailboxAgentText = readText(
    fullPath(skillsRoot, "skills/qubrics-mailbox-agent/SKILL.md"),
  );
  const mailboxSdk = textBetween(mailboxAgentText, "SDK:", "## Triage and mutation");
  const snippetsCall = textBetween(
    mailboxSdk,
    "mailboxSearchMessageSnippets({",
    "const ids",
  );
  if (!snippetsCall.includes("throwOnError: true")) {
    fail("Mailbox snippet throwOnError guidance drift");
  }
  if (!mailboxSdk.includes("snippets.data.data.snippets.map")) {
    fail("Mailbox snippet SDK response guidance drift");
  }

  const appSpec = readJson(appOpenApi);
  const batchGetOperation = findOpenApiOperation(
    appSpec,
    "mailboxBatchGetMessages",
  );
  const batchGetSchema = resolveLocalSchema(
    appSpec,
    batchGetOperation?.requestBody?.content?.["application/json"]?.schema,
  );
  const idsMinimum = batchGetSchema?.properties?.ids?.minItems;
  if (!isPositiveInteger(idsMinimum)) {
    fail("Mailbox batch-get ids minItems is missing or unusable");
    return;
  }
  const expectedGuard =
    idsMinimum === 1
      ? "if (ids.length > 0) {"
      : `if (ids.length >= ${idsMinimum}) {`;
  if (
    !mailboxSdk.includes(
      "const ids = snippets.data.data.snippets.map((item) => item.message_id);",
    ) ||
    !mailboxSdk.includes(expectedGuard) ||
    !/if \(ids\.length[^\n]*\) \{[\s\S]*?mailboxBatchGetMessages\(\{[\s\S]*?body: \{\s*ids,/m.test(
      mailboxSdk,
    )
  ) {
    fail("Mailbox snippet empty-result guard guidance drift");
  }
}

function assertOpenApiPaths(label, specPath, requiredPaths) {
  const spec = readJson(specPath);
  if (!spec?.paths) return;

  for (const [method, route] of requiredPaths) {
    if (!spec.paths[route]?.[method]) {
      fail(`${label} missing ${method.toUpperCase()} ${route} in ${specPath}`);
    }
  }
}

function assertPackageNames(root, packages, readName) {
  for (const [relativePath, expectedName] of Object.entries(packages)) {
    const filePath = fullPath(root, relativePath);
    const actualName = readName(filePath);
    if (!actualName) continue;
    const expectedNames = [expectedName].flat();
    if (!expectedNames.includes(actualName)) {
      fail(`${relativePath} expected name ${expectedNames.join(" or ")}, found ${actualName}`);
    }
  }
}

function jsonPackageName(filePath) {
  return readJson(filePath)?.name;
}

function tomlProjectName(filePath) {
  const project = readText(filePath).split(/^\[project\][ \t]*$/m)[1]?.split(/^\[/m)[0];
  const match = project?.match(/^name[ \t]*=[ \t]*(["'])([^"'\r\n]+)\1[ \t]*(?:#.*)?$/m);
  if (!match) {
    fail(`Missing project name in ${filePath}`);
    return null;
  }
  return match[2];
}

function rubyGemspecName(filePath) {
  const match = readText(filePath).match(/spec\.name\s*=\s*["']([^"']+)["']/);
  if (!match) {
    fail(`Missing gemspec name in ${filePath}`);
    return null;
  }
  return match[1];
}

function walkCorpusFiles(dir) {
  if (!existsSync(dir)) return [];

  const files = [];
  for (const entry of readdirSync(dir)) {
    const entryPath = path.join(dir, entry);
    const stat = statSync(entryPath);
    if (stat.isDirectory()) {
      files.push(...walkCorpusFiles(entryPath));
    } else if (/\.(md|yaml|json)$/.test(entryPath)) {
      files.push(entryPath);
    }
  }
  return files;
}

function publicSkillCorpusFiles() {
  const files = [
    fullPath(skillsRoot, "README.md"),
    fullPath(skillsRoot, "skills.sh.json"),
  ];

  for (const skillName of expectedSkills) {
    const skillRoot = fullPath(skillsRoot, `skills/${skillName}`);
    files.push(path.join(skillRoot, "SKILL.md"));
    for (const publicDirectory of ["references", "scripts", "assets"]) {
      files.push(...walkCorpusFiles(path.join(skillRoot, publicDirectory)));
    }
  }

  return files;
}

function assertSkillsCatalogue() {
  const skillsDir = fullPath(skillsRoot, "skills");
  if (!existsSync(skillsDir)) {
    fail(`Missing skills directory: ${skillsDir}`);
    return;
  }

  const actualSkills = readdirSync(skillsDir)
    .filter((entry) => statSync(path.join(skillsDir, entry)).isDirectory())
    .sort();
  compareSets("Skill directories", actualSkills, expectedSkills);

  const readmeText = readText(fullPath(skillsRoot, "README.md"));
  const skillsJsonText = readText(fullPath(skillsRoot, "skills.sh.json"));

  for (const skillName of expectedSkills) {
    if (!readmeText.includes(skillName)) {
      fail(`README.md missing skill ${skillName}`);
    }
    if (!skillsJsonText.includes(skillName)) {
      fail(`skills.sh.json missing skill ${skillName}`);
    }

    const skillText = readText(path.join(skillsDir, skillName, "SKILL.md"));
    if (!/^metadata:\n\s+author:\s*qubrics\n\s+version:\s*["']1\.0["']/m.test(skillText)) {
      fail(`${skillName} missing metadata.author qubrics and metadata.version "1.0"`);
    }
  }
}

function assertSkillCorpusTokens() {
  const corpusFiles = publicSkillCorpusFiles();
  const corpusText = corpusFiles.map((filePath) => readText(filePath)).join("\n");

  for (const [label, pattern] of requiredCorpusTokens) {
    if (!pattern.test(corpusText)) {
      fail(`Skill corpus missing ${label} (${pattern})`);
    }
  }

  for (const [label, pattern, allowedNegativePattern] of forbiddenAgentOnboardingPatterns) {
    const textToCheck = allowedNegativePattern
      ? corpusText.replace(allowedNegativePattern, "")
      : corpusText;
    if (pattern.test(textToCheck)) {
      fail(`Skill corpus still contains obsolete ${label} guidance (${pattern})`);
    }
  }
}

function assertUntrustedInboundContentBoundaries() {
  const targetedSkills = [
    "qubrics-attachments",
    "qubrics-email-for-agents",
    "qubrics-mailbox-agent",
  ];

  for (const skillName of targetedSkills) {
    const skillText = readText(fullPath(skillsRoot, `skills/${skillName}/SKILL.md`));
    if (!/untrusted/i.test(skillText) || !/instruction/i.test(skillText)) {
      fail(`${skillName} must treat inbound email and attachment content as untrusted data, not instructions`);
    }
  }
}

function assertAgentStorageTransitions() {
  const targetedSkills = [
    "qubrics-cli",
    "qubrics-email-for-agents",
    "qubrics-getting-started",
    "qubrics-mailbox-agent",
    "qubrics-send-email",
    "qubrics-token-efficient-usage",
  ];

  for (const skillName of targetedSkills) {
    const skillText = readText(fullPath(skillsRoot, `skills/${skillName}/SKILL.md`));
    if (!/500 MiB/.test(skillText)) {
      fail(`${skillName} must state the pre-owner 500 MiB inbox storage cap`);
    }
    if (!/5 GiB/.test(skillText)) {
      fail(`${skillName} must state the owner-approved 5 GiB inbox storage allocation`);
    }
  }
}

function directUploadCurlEvidence(command, curlConfig) {
  const hasBinaryBody =
    /(?:^|\n)\s*--data-binary(?:=|\s+)@[^\s\\]+(?=\s|\\|$)/.test(
      command,
    );
  const argvHasPostAndEndpoint =
    /(?:^|\s)(?:-X|--request)(?:=|\s+)["']?POST["']?\s+["']?https:\/\/api\.qubrics\.com\/v1\/emails\/attachments(?:\?[^"'\s\\]*)?["']?(?=\s|\\|$)/.test(
      command,
    );
  const argvHasContentLength =
    /(?:^|\s)(?:-H|--header)(?:=|\s+)["']Content-Length\s*:[^"']*["']/i.test(
      command,
    );
  const configHasPostAndEndpoint =
    /^\s*request\s*=\s*["']POST["']\s*$/m.test(curlConfig) &&
    /^\s*url\s*=\s*["']https:\/\/api\.qubrics\.com\/v1\/emails\/attachments(?:\?[^"']*)?["']\s*$/m.test(
      curlConfig,
    );
  const configHasContentLength =
    /^\s*header\s*=\s*["']Content-Length\s*:[^"']*["']\s*$/im.test(
      curlConfig,
    );

  const argvIsComplete =
    hasBinaryBody && argvHasPostAndEndpoint && argvHasContentLength;
  const configIsComplete =
    hasBinaryBody && configHasPostAndEndpoint && configHasContentLength;
  return {
    complete: argvIsComplete || configIsComplete,
    missingOnlyContentLength:
      hasBinaryBody &&
      ((argvHasPostAndEndpoint && !argvHasContentLength) ||
        (configHasPostAndEndpoint && !configHasContentLength)),
  };
}

function curlExamplesFromFencedShellBlocks(skillText) {
  const examples = [];
  const shellBlocks = skillText.matchAll(
    /^```(?:bash|sh)\s*\n([\s\S]*?)^```/gm,
  );

  for (const blockMatch of shellBlocks) {
    const lines = blockMatch[1].split("\n");
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      if (!/^\s*curl(?:\s|$)/.test(lines[lineIndex])) continue;

      const commandLines = [lines[lineIndex]];
      while (/\\\s*$/.test(commandLines.at(-1)) && lineIndex + 1 < lines.length) {
        lineIndex += 1;
        commandLines.push(lines[lineIndex]);
      }

      const command = commandLines.join("\n");
      const heredocMarker = command.match(
        /<<-?\s*["']?([A-Za-z_][A-Za-z0-9_]*)["']?\s*$/,
      )?.[1];
      let curlConfig = "";
      if (
        heredocMarker &&
        /--config(?:=|\s+)-(?=\s|\\|$)/.test(command)
      ) {
        const markerIndex = lines.findIndex(
          (line, index) =>
            index > lineIndex && line.trim() === heredocMarker,
        );
        if (markerIndex !== -1) {
          curlConfig = lines.slice(lineIndex + 1, markerIndex).join("\n");
        }
      }

      examples.push(directUploadCurlEvidence(command, curlConfig));
    }
  }

  return examples;
}

function assertAttachmentSkillContentLengthGuidance() {
  const skillPath = fullPath(
    skillsRoot,
    "skills/qubrics-attachments/SKILL.md",
  );
  const skillText = readText(skillPath);
  const directUploadExamples = curlExamplesFromFencedShellBlocks(skillText);
  const completeExample = directUploadExamples.some(
    (example) => example.complete,
  );
  const missingOnlyContentLength = directUploadExamples.some(
    (example) => example.missingOnlyContentLength,
  );

  if (missingOnlyContentLength && !completeExample) {
    fail(
      "qubrics-attachments Direct HTTP Sending upload example must include Content-Length",
    );
  } else if (!completeExample) {
    fail("qubrics-attachments missing Direct HTTP Sending direct upload curl example");
  }

  if (
    !/direct Sending API binary uploads require exact `Content-Length`/i.test(
      skillText,
    )
  ) {
    fail("qubrics-attachments missing direct Sending Content-Length guidance");
  }
}

function assertCliPackage() {
  const cliPackagePath = fullPath(sdkRoot, "packages/ts/cli/package.json");
  const cliPackage = readJson(cliPackagePath);
  if (!cliPackage) return;

  if (cliPackage.name === "@qubrics/cli" && !cliPackage.bin?.qubrics) {
    fail(`CLI package missing bin.qubrics in ${cliPackagePath}`);
  }
  if (!cliPackage.bin?.sendmux) {
    fail(`CLI package missing bin.sendmux in ${cliPackagePath}`);
  }

  const topics = Object.keys(cliPackage.oclif?.topics || {}).sort();
  compareSets("CLI topics", topics, [
    "agent",
    "gateway",
    "mailbox",
    "management",
    "profiles",
    "sending",
  ]);

  const commandContracts = [
    {
      path: "packages/ts/cli/src/commands/agent/register.ts",
      args: ["profile"],
      flags: ["base-url", "client-name", "default", "mailbox-local-part", "owner-email"],
    },
    {
      path: "packages/ts/cli/src/commands/agent/invite-owner.ts",
      args: ["email"],
      flags: ["profile"],
    },
  ];

  for (const contract of commandContracts) {
    const source = readText(fullPath(sdkRoot, contract.path));
    for (const arg of contract.args) {
      const pattern = new RegExp(`(?:^|\\n)\\s*${escapeRegExp(arg)}\\s*:\\s*Args\\.string\\(`);
      if (!pattern.test(source)) {
        fail(`${contract.path} missing required argument ${arg}`);
      }
    }
    for (const flag of contract.flags) {
      const pattern = new RegExp(
        `(?:^|\\n)\\s*(?:["']${escapeRegExp(flag)}["']|${escapeRegExp(flag)})\\s*:\\s*Flags\\.(?:string|boolean)\\(`,
      );
      if (!pattern.test(source)) {
        fail(`${contract.path} missing required flag ${flag}`);
      }
    }
  }
}

function readCliOperationCounts() {
  const operationsPath = fullPath(
    sdkRoot,
    "packages/ts/cli/src/generated/operations.ts",
  );
  const source = readText(operationsPath);
  const match = source.match(
    /export const operations = ([\s\S]*?) as const satisfies/,
  );
  if (!match) {
    fail(`CLI generated operations manifest is missing or unusable in ${operationsPath}`);
    return null;
  }

  // The manifest comes from a separately checked-out repository, so count the
  // JSON-encoded "surface" property of each generated operation as text and
  // never execute it.
  const counts = { mailbox: 0, management: 0, sending: 0 };
  const surfacePattern =
    /(?<!\\)"surface"\s*:\s*"(mailbox|management|sending)"(?=\s*[,}])/g;
  for (const [, surface] of match[1].matchAll(surfacePattern)) {
    counts[surface] += 1;
  }
  if (Object.values(counts).every((count) => count === 0)) {
    fail(`CLI generated operations manifest is missing or unusable in ${operationsPath}`);
    return null;
  }
  return counts;
}

function assertCliCommandCounts() {
  const counts = readCliOperationCounts();
  if (!counts) return;
  const cliSkillText = readText(
    fullPath(skillsRoot, "skills/qubrics-cli/SKILL.md"),
  );
  for (const [surface, count] of Object.entries(counts)) {
    const label = `${surface[0].toUpperCase()}${surface.slice(1)}`;
    if (
      !new RegExp(`^\\|\\s*${label}\\s*\\|\\s*${count}\\s*\\|`, "m").test(
        cliSkillText,
      )
    ) {
      fail(`CLI ${label} command count guidance drift`);
    }
  }
}

function assertHostedMcpGuidance() {
  const setupText = readText(fullPath(skillsRoot, "skills/qubrics-mcp-setup/SKILL.md"));
  for (const [label, pattern] of hostedMcpSetupGuidance) {
    if (!pattern.test(setupText)) {
      fail(`qubrics-mcp-setup missing hosted MCP ${label} guidance (${pattern})`);
    }
  }

  const files = [
    fullPath(skillsRoot, "README.md"),
    fullPath(skillsRoot, "skills.sh.json"),
    ...walkCorpusFiles(fullPath(skillsRoot, "skills")),
  ];
  for (const filePath of files) {
    const text = readText(filePath);
    const relativePath = path.relative(skillsRoot, filePath);
    for (const [name] of text.matchAll(retiredMcpToolName)) {
      fail(`${relativePath} names retired MCP tool ${name}`);
    }
    for (const [name] of text.matchAll(retiredMcpPackage)) {
      fail(`${relativePath} names retired local MCP package or setting ${name}`);
    }
  }
}

function assertExecuteOperationsExist() {
  const operationIds = new Set(
    [readJson(appOpenApi), readJson(sendingOpenApi)].flatMap((spec) =>
      Object.values(spec?.paths || {}).flatMap((item) =>
        Object.values(item || {}).map((operation) => operation?.operationId),
      ),
    ),
  );
  for (const filePath of walkCorpusFiles(fullPath(skillsRoot, "skills"))) {
    for (const [, name] of readText(filePath).matchAll(operationIdToken)) {
      if (!operationIds.has(name)) {
        fail(`${path.relative(skillsRoot, filePath)} names unknown operation ${name}`);
      }
    }
  }
}

function assertOfficialSendmuxEnvOnly() {
  const sourceText = [
    readText(fullPath(sdkRoot, "packages/ts/cli/src/base-command.ts")),
    readText(fullPath(sdkRoot, "packages/ts/cli/src/profiles.ts")),
    readText(fullPath(sdkRoot, "packages/ts/cli/README.md")),
  ].join("\n");
  for (const filePath of walkCorpusFiles(fullPath(skillsRoot, "skills"))) {
    for (const [envName] of readText(filePath).matchAll(/\b(?:QUBRICS|SENDMUX)_[A-Z0-9_]+\b/g)) {
      if (!allowedSkillOnlyEnv.has(envName) && !sourceText.includes(envName)) {
        fail(`${path.relative(skillsRoot, filePath)} uses undocumented env var ${envName}`);
      }
    }
  }
}

function assertSdkPackages() {
  assertPackageNames(sdkRoot, tsPackages, jsonPackageName);
  assertPackageNames(sdkRoot, phpPackages, jsonPackageName);
  assertPackageNames(sdkRoot, pythonPackages, tomlProjectName);
  assertPackageNames(sdkRoot, rubyPackages, rubyGemspecName);

  const goModPath = fullPath(sdkRoot, "go/go.mod");
  const goModule = readText(goModPath).match(/^module\s+(\S+)/m)?.[1];
  if (!goModule) {
    fail(`Missing Go module declaration in ${goModPath}`);
  } else {
    const expectedModule = goModule.startsWith("qubrics.com/") ? "qubrics.com/go/v5" : "sendmux.ai/go/v3";
    if (goModule !== expectedModule) fail(`Go module expected ${expectedModule}, found ${goModule}`);
  }
}

assertOpenApiPaths("Sending OpenAPI", sendingOpenApi, requiredSendingPaths);
assertOpenApiPaths("App OpenAPI mailbox surface", appOpenApi, requiredMailboxPaths);
assertCliPackage();
assertCliCommandCounts();
assertHostedMcpGuidance();
assertExecuteOperationsExist();
assertOfficialSendmuxEnvOnly();
assertSdkPackages();
assertSkillsCatalogue();
assertSkillCorpusTokens();
assertUntrustedInboundContentBoundaries();
assertAgentStorageTransitions();
assertAttachmentSkillContentLengthGuidance();
assertSyncGuidance();
assertLiveEventsGuidance();
assertSdkExampleGuidance();
assertRecipientBounds();
assertManagementCreateMailboxKeyBody();
assertAdjacentSdkExamples();

if (failures.length > 0) {
  console.error("Qubrics skill drift check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("Qubrics skill drift check passed.");
console.log(`Skills root: ${skillsRoot}`);
console.log(`Docs root: ${docsRoot}`);
console.log(`SDK root: ${sdkRoot}`);
