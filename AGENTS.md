# Qubrics Skills Agent Guide

Build only public Qubrics agent skills in this repository.

## Rules

- Teach only public Qubrics surfaces: API endpoints, SDK packages, the `qubrics` CLI, and Qubrics MCP servers.
- Do not expose Qubrics backend, hosting, datastore, service, vendor, or implementation details.
- Verify every endpoint, command, tool, package name, and key prefix from source before writing it into a skill.
- Keep `SKILL.md` bodies under 500 lines when possible. Move detail to one-level `references/` files.
- Use only canonical skill resource directories: `references/`, `scripts/`, and `assets/`.
- Draft evals before skill bodies. Validate, benchmark, optimise descriptions, and package each skill before marking it done.
- Use Australian spelling in public copy.
- Never put secrets in files or examples.
- When plugin bundle generation reads a source or metadata file, include that file in every relevant CI path filter and test each filter list independently.
- New skills, plugins, env vars, files and copy use the Qubrics name (`qubrics-<purpose>`, `QUBRICS_*`). Sendmux is the old brand: names starting `sendmux` or `SENDMUX_` are legacy compatibility aliases (the `SENDMUX_*` env fallbacks, `X-Sendmux-*` webhook headers, `mcp.sendmux.ai`, `@sendmux/cli`, `sendmux-mcp`, the deprecated `sendmux` plugin, the drift-check `SENDMUX_DOCS`/`SENDMUX_SDK` vars and the local `sendmux-*` checkout folders). Keep them exactly where they already work; never copy them as a naming pattern.

## Layout

```text
skills/
  <skill-name>/
    SKILL.md
    references/
    scripts/
    assets/
```

## Publish Boundary

Canonical GitHub repo: `qubrics/skills`, with `main` as the default branch. Keep public examples on `npx skills add qubrics/skills`.

Do not publish a new release, register/update skills.sh metadata, or publish docs without explicit approval.

Skill content changes merged to `main` are not complete until a new public GitHub release is created and verified. Bump `openclaw.skills.json` to the next SemVer version, tag/release that exact version, verify `gh release view` lists the `acceptance.json` asset (attached by `release-receipt.yml`; SDK release checks download it), and verify the relevant publishing/sync workflows before reporting the skill work complete.

For multiline GitHub release notes, use `gh release ... --notes-file -` or a real notes file; never pass escaped `\n` strings. Verify the saved body has real Markdown line breaks before reporting success.

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
