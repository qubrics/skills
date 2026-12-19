# Two-tool hosted MCP compatibility (qubrics/qubrics#1392)

This review covers the proposed lane at Skills `60bd725ae3647b696f8549780c48d25540d1ac18` (branch `agent/infra-migration-g-1392`) against App `21b34cda9bf12370979ff9fedf52a1e96bda2ae8`, Sending `2f4226655efc05f109b5feda50ed2ca1570aea91` and SDK `43e405a02bef470853d1f9a418fc9494901619ca`. The producer inputs are unchanged by this pull request. The skill text changed, and the `qubrics-*` dependency map dropped its `mcp`, `mcpSetup`, `mcpCatalog`, Python MCP `public` and `pythonScripts` selectors, so each changed skill gets a new skill digest and contract digest.

`scripts/skill-compatibility.mjs` run locally against those inputs lists ten proposed entries without a matching review: `qubrics-agent-email-inbox`, `qubrics-attachments`, `qubrics-email-for-agents`, `qubrics-email-for-ai-agents`, `qubrics-getting-started`, `qubrics-mailbox-agent`, `qubrics-management`, `qubrics-mcp-setup`, `qubrics-send-email` and `qubrics-token-efficient-usage`. The published lane is unchanged and keeps its existing reviews.

## What changed in the skills

- Hosted MCP at `https://mcp.qubrics.com/mcp` is taught as exactly two tools. `search` takes `query`, optional `category` and optional `detail`, and returns up to eight operations with `id`, `description`, `price`, `required_parameters` and `access`. `execute` takes `endpoint_id` and `params` grouped as `path`, `query`, `headers` and `body`, and carries JSON only, so real files go through upload intents. Sources: qubrics/qubrics#1390, qubrics/qubrics#1392 and spec A57, which retires the per-operation tools and the local MCP package.
- The hosted server accepts hosted OAuth or a Qubrics API key sent as `Authorization: Bearer <key>` (qubrics/qubrics#1390, qubrics/docs#140). The MCP setup skill prefers OAuth and gives clients without remote MCP OAuth the key header, read from the client's secret store, environment variable or password input. Client header examples reuse the shapes the skill already documented for each client. The key's permissions and selected mailboxes limit what `search` returns. A REST OAuth access token is still not a hosted MCP bearer.
- Every operation id the skills name, as an `execute` `endpoint_id` or SDK function, is an `operationId` in the pinned App or Sending OpenAPI document. `scripts/check-skill-drift.mjs` now checks this.
- Old per-operation tool names, the local `qubrics-mcp` package, its console scripts, its `QUBRICS_MCP_*` settings and its per-surface API key settings are removed from the skills.
- REST examples default to `https://api.qubrics.com/v1/<path>` (spec D28). The Sending connection check keeps `https://smtp.qubrics.com/api/v1/me`, an alias that stays per spec D4, because the Sending and Management connection checks share `GET /me`.
- Attachment guidance drops the MCP-only inline `content_base64` mode and the `presign_upload_url` flag. Real files use `mailboxCreateAttachmentUpload` or `sendingCreateAttachmentUpload` and an external upload; both operations exist in the pinned documents. Attachment text uses `mailboxRequestAttachmentText` and `mailboxGetAttachmentText`.
- The `smx_int_` key guidance from main is kept and applies to the hosted API key header. CLI commands, SDK calls, approval, identity and untrusted-content guidance are unchanged.

## Result

Every command, operation id, request shape and authentication step these skills name exists at the reviewed App, Sending and SDK revisions or in the cited Qubrics changes. Each skill below is recorded as compatible. No model-graded benchmark was run for this change.

Reviewer: AI source reviewer, Claude Code session `infra-migration-g-1392`, on 11 December 2026.

Sources: qubrics/qubrics#1390, qubrics/qubrics#1392, qubrics/docs#140, qubrics/qubrics `specs/infra-migration-g/spec.md` (A57, D4, D28).
