# Two-tool hosted MCP compatibility (qubrics/qubrics#1392)

This review covers the proposed lane at Skills `53804fdca51064d17b205aa9dfb18aa06ae0480d` (branch `agent/infra-migration-g-1392`) against App `21b34cda9bf12370979ff9fedf52a1e96bda2ae8`, Sending `2f4226655efc05f109b5feda50ed2ca1570aea91` and SDK `a548eb230d2f94f636a3c7c8ab57dacef134488b`. The producer inputs are unchanged by this pull request. The skill text changed, and the `qubrics-*` dependency map dropped its `mcp`, `mcpSetup`, `mcpCatalog`, Python MCP `public` and `pythonScripts` selectors, so each changed skill gets a new skill digest and contract digest.

`scripts/skill-compatibility.mjs` run locally against those inputs lists ten proposed entries without a matching review: `qubrics-agent-email-inbox`, `qubrics-attachments`, `qubrics-email-for-agents`, `qubrics-email-for-ai-agents`, `qubrics-getting-started`, `qubrics-mailbox-agent`, `qubrics-management`, `qubrics-mcp-setup`, `qubrics-send-email` and `qubrics-token-efficient-usage`. The published lane is unchanged and keeps its existing reviews.

## What changed in the skills

- Hosted MCP at `https://mcp.qubrics.com/mcp` is taught as exactly two tools. `search` takes `query`, optional `category` and optional `detail`, and returns up to eight operations with `id`, `description`, `price`, `required_parameters` and `access`. `execute` takes `endpoint_id` and `params` grouped as `path`, `query`, `headers` and `body`. Source: qubrics/qubrics `ac923c7ac7b0334a745db5e323da1a2703fecb12`, `gateway/src/server/mcp.rs` (tool definitions and server instructions), `gateway/src/server/discovery/search.rs` (result fields and the limit of eight) and `gateway/src/forward.rs` (params shape; JSON bodies only, so raw-byte uploads go through upload intents). Spec A57 in `specs/infra-migration-g/spec.md` retires the per-operation tools and the Python MCP server.
- Every operation id the skills name, as an `execute` `endpoint_id` or SDK function, is an `operationId` in the pinned App or Sending OpenAPI document. The gateway catalog under `gateway/src/catalog/endpoints/legacy/` uses the same 124 ids. `scripts/check-skill-drift.mjs` now checks this.
- Old per-operation tool names, the local `qubrics-mcp` package, its console scripts and its `QUBRICS_MCP_*` settings are removed from the skills. Clients that cannot use remote MCP OAuth are routed to the `qubrics` CLI or an SDK, which are unchanged at SDK `a548eb23`.
- REST examples default to `https://api.qubrics.com/v1/<path>` (spec D28). The Sending connection check keeps `https://smtp.qubrics.com/api/v1/me`, an alias that stays per spec D4, because the Sending and Management connection checks share `GET /me`.
- Attachment guidance drops the MCP-only inline `content_base64` mode and the `presign_upload_url` flag. Real files use `mailboxCreateAttachmentUpload` or `sendingCreateAttachmentUpload` and an external upload; both operations exist in the pinned documents. Attachment text uses `mailboxRequestAttachmentText` and `mailboxGetAttachmentText`.
- CLI commands, SDK calls, key families, approval, identity and untrusted-content guidance are unchanged.

## Result

Every command, operation id, request shape and authentication step these skills name exists at the reviewed App, Sending and SDK revisions or in the reviewed gateway source. Each skill below is recorded as compatible. No model-graded benchmark was run for this change.

Reviewer: AI source reviewer, Claude Code session `infra-migration-g-1392`, on 11 December 2026.

Sources: qubrics/qubrics#1392, qubrics/qubrics `specs/infra-migration-g/spec.md` (A57, D4, D28).
