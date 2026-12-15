# smx_int_ keys on Rust, MCP, AI SDK and LangChain (qubrics-sdk#493, qubrics/qubrics#1364)

This review compares SDK `29ee85501c47befcc8417d09d71f1401023d0622` (reviewed in `../sdk-490-int-keys-20261213/`) with `43e405a02bef470853d1f9a418fc9494901619ca`, the merge of qubrics-sdk#493. It checks them against the published lane at Skills `9d8059b10111943ce08860217a27222f43507686` and the proposed lane in this change. The App (`21b34cda9bf12370979ff9fedf52a1e96bda2ae8`) and Sending (`2f4226655efc05f109b5feda50ed2ca1570aea91`) producer inputs are unchanged. `releaseInputs.sdkRevision` moves to `43e405a0`.

## Contract changes in the selected SDK surfaces

- **Key kinds (widening):** the Rust core (`rust/src/core.rs`), the Python MCP server (`create_server`), the TypeScript AI SDK toolkit and the Python LangChain toolkit now accept `smx_int_` keys on Mailbox and Sending, as #490 did for the other clients. `smx_root_` keys are still refused there. The MCP `server.json` option text and the Go `mailbox` and `sending` package docs list `smx_int_`.
- No command, tool, request shape or response changed. Every skill's contract digest is the same at `29ee8550` and `43e405a0`, so the 22 records in `../sdk-490-int-keys-20261213/` still match.

## Skill impact

- **Published lane:** unchanged. Those skills name `smx_mbx_` keys and `smx_agent_` tokens, which are still accepted, and claim no other prefix is refused.
- **Proposed lane, text updated in this change:** `qubrics-mcp-setup` told users to run the local Mailbox and Sending MCP tools with `smx_mbx_` keys or `smx_agent_` tokens. It now lists an `smx_int_` key with Mailbox permissions or `email.send` too. `qubrics-send-email` said the curl example key must be a send-capable `smx_mbx_` key, and `qubrics-getting-started` said the Sending HTTP API needs one. Both now name an `smx_int_` key with `email.send` as well. The MCP server claim added in `qubrics-getting-started` by the previous review is now backed by the server code, not only the Python core.
- **Proposed lane, text unchanged:** no skill names the Rust crate, the AI SDK or LangChain key rules.

Every skill below is recorded as compatible with SDK `43e405a0`.

Reviewer: AI source reviewer, Claude Code session `qubrics-pricing-cutover-1364`, on 13 December 2026.

Sources: [SDK diff](https://github.com/qubrics/qubrics-sdk/compare/29ee85501c47befcc8417d09d71f1401023d0622...43e405a02bef470853d1f9a418fc9494901619ca), qubrics/qubrics-sdk#493.
