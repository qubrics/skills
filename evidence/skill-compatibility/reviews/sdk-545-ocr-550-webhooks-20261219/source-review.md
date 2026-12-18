# Mailbox, management and MCP setup skills against qubrics-sdk d235c090 (qubrics/qubrics#1536)

Reviewed 19 December 2026.

The qubrics-sdk release-please guard (run 50388391595, SDK `d235c090972b6799b495fad76c60041236923b3a`) failed on `published/sendmux-mailbox-agent`, contract `17b38cc3`. A local `scripts/skill-compatibility.mjs --prepare-candidate` against SDK `d235c090` and this branch lists six entries without a review: `mailbox-agent`, `management` and `mcp-setup` in both the published lane (`9d8059b1`) and the proposed lane.

Contract changes since the last reviewed SDK (`29131abf`):

- qubrics-sdk#545 adds an optional `ocr` query parameter (`true` or `false`) to `POST` and `GET /mailbox/messages/{message_id}/attachments/{attachment_id}/text` in every SDK, the CLI (`--query ocr=true`) and both MCP attachment text tools. Omitting it keeps standard extraction, and no callable name changes.
- qubrics-sdk#550 regenerates descriptions for the Standard Webhooks contract: the `webhook-id` and `webhook-signature` headers replace the old `X-Sendmux-*` header mentions. No schema or validation change.
- qubrics-sdk#547 makes the hosted MCP server reject a revoked OAuth access token on the next request. Tool names and arguments are unchanged.

Per skill:

- `mailbox-agent`: every command, tool and SDK call it names is unchanged and still valid, because `ocr` is optional. The published `sendmux-mailbox-agent` at `9d8059b1` still says "OCR is unavailable". That line is now stale, but following it never sends a wrong request. This branch replaces the line in the proposed `qubrics-mailbox-agent` with the `ocr=true` opt-in, using the contract's own wording.
- `management`: it names `management:rotate-webhook-secret` and `managementRotateWebhookSecret`, both unchanged. It never names a webhook header or signature format.
- `mcp-setup`: it describes hosted OAuth at `https://mcp.qubrics.com/mcp` and local servers. It makes no claim about token revocation or the attachment text tools.

Reviewer: AI source reviewer, Claude Code session `qubrics-rebrand-finish-1536`, on 19 December 2026.
