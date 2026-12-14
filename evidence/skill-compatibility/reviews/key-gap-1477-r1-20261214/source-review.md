# MCP setup key wording (qubrics#1477 check run 1 gap, follow-up)

Reviewed 14 December 2026.

`qubrics-mcp-setup` keeps two lines that still taught the old key kinds after #84:

- `evals/evals.json` eval 1 graded Management as `smx_root_` and Mailbox and Sending as `smx_mbx_`. It now grades the same mapping as the skill body: `smx_int_` (or an older `smx_root_`) for Management, `smx_int_` with Mailbox permissions, `smx_mbx_` or scoped `smx_agent_` for Mailbox, and `smx_int_` with `email.send`, send-capable `smx_mbx_` or owner-approved Sending-resource `smx_agent_` for Sending.
- The Codex Mailbox stdio example now names an `smx_int_` key with Mailbox permissions and says an `smx_mbx_` mail password key also works.

Source checked: the skill body already lists `smx_int_` with Mailbox permissions for the local Mailbox MCP server, and `evidence/skill-compatibility/reviews/key-gap-1477-20261214/source-review.md` records that the SDK, CLI and MCP accept `smx_int_` keys on Mailbox and Sending at the reviewed SDK revision. No command, tool, flag or request shape changes.
