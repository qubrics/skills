# Hosted MCP API key header (qubrics/qubrics#1392)

This review covers `qubrics-mcp-setup` in the proposed lane at Skills `92d83aa0ee4185229635ea6e69379784de70adc0` (branch `agent/infra-migration-g-1392`) against App `21b34cda9bf12370979ff9fedf52a1e96bda2ae8`, Sending `2f4226655efc05f109b5feda50ed2ca1570aea91` and SDK `a548eb230d2f94f636a3c7c8ab57dacef134488b`. It follows the two-tool review in `../infra-migration-g-1392-20261211/source-review.md`. Only the authentication guidance changed.

## What changed in the skill

- The hosted server at `https://mcp.qubrics.com/mcp` accepts a Qubrics API key as `Authorization: Bearer <key>`. Source: qubrics/qubrics `ac923c7ac7b0334a745db5e323da1a2703fecb12`, `gateway/src/server/mcp.rs` (`require_bearer`), `gateway/src/auth/credential.rs` (`CredentialKind::from_token` treats any bearer that is not an agent token, MCP grant or JWT as an API key) and `gateway/src/server/mcp_tests.rs` (a `Bearer smx_root_fixture` request).
- The skill prefers hosted OAuth. A client or framework without remote MCP OAuth sends the key header instead of being routed to the `qubrics` CLI or an SDK. The key is read from the client's secret store, environment variable or password input; raw keys stay out of checked-in config and process arguments, and the user is not asked to paste one.
- Client examples reuse the header shapes the skill already documented for each client before this pull request: Cursor `${env:NAME}`, Claude Code `.mcp.json` `${VAR}`, Codex `bearer_token_env_var`, VS Code `${input:...}` with `password: true`, Copilot CLI `${VAR}` and Gemini CLI `$VAR`. The Cline CLI note keeps its existing rule that the CLI does not expand `${env:NAME}`.
- The API key's permissions and selected mailboxes limit which operations `search` returns. Verification adds a `401` step for the key header.
- The rule that a REST OAuth access token is not a hosted MCP bearer is unchanged.

## Result

Every client setting, header and operation id the skill names exists at the reviewed revisions or in the reviewed gateway source. `qubrics-mcp-setup` is recorded as compatible. No model-graded benchmark was run for this change.

Reviewer: AI source reviewer, Claude Code session `infra-migration-g-1392`, on 11 December 2026.

Sources: qubrics/qubrics#1392, qubrics/docs#140.
