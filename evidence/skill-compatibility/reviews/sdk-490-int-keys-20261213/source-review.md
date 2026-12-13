# smx_int_ keys on Mailbox and Sending (qubrics-sdk#490, qubrics/qubrics#1364)

This review compares SDK `102b15cecbe71df8c1cca3b3e577806d3a9082cd` (the last revision the release guard accepted against Skills v2.0.18) with `29ee85501c47befcc8417d09d71f1401023d0622`. It checks them against the published lane at Skills `9d8059b10111943ce08860217a27222f43507686` and the proposed lane in this change. The App (`21b34cda9bf12370979ff9fedf52a1e96bda2ae8`) and Sending (`2f4226655efc05f109b5feda50ed2ca1570aea91`) producer inputs are unchanged.

The release guard at SDK `29ee8550` (Release Please run 49055004480) failed on `published/agent-email-inbox`. A local run of `scripts/skill-compatibility.mjs` against the same inputs lists all 22 entries without a matching review.

## Contract changes in the selected SDK surfaces

- **Key kinds (widening):** qubrics-sdk#490 lets the TypeScript core (`assertApiKeyKind`), the CLI (`isApiKeyCompatibleWithKind`, `packages/ts/cli/src/key-kind.ts`), Python, Go, PHP and Ruby clients accept `smx_int_` keys on the Mailbox and Sending surfaces and send them as the bearer token. The API stays the judge of the key's permissions and mailboxes (403). `smx_root_` keys are still refused on Mailbox and Sending. `smx_mbx_` keys and `smx_agent_` tokens behave as before. The Python MCP server uses the Python core, so it accepts the same keys.
- **Tests and docs:** qubrics-sdk#491 adds a PHP header test. Package READMEs list `smx_int_` beside the existing prefixes. The Ruby SDK 4.0.0 release commit (#360) changes only release metadata.

No command, tool, request shape or response changed.

## Skill impact

- **Published lane (`sendmux-*`, `agent-email-inbox`, `email-for-ai-agents`):** these skills predate `smx_int_`. They name `smx_mbx_` keys and `smx_agent_` tokens for Mailbox and Sending and `smx_root_` keys for Management, and every one of those is still accepted. They make no claim that other prefixes are refused, so their instructions stay valid.
- **Proposed lane, text updated in this change:** `qubrics-getting-started` said "today the SDK Mailbox and Sending clients and the CLI mailbox and sending commands accept only `smx_mbx_` keys and `smx_agent_` tokens". That is no longer true, so it now says those clients, the CLI and the MCP server accept `smx_int_` keys too, and that an `smx_root_` key works on Management only. `qubrics-cli`, `qubrics-mcp-setup`, `qubrics-mailbox-agent`, `qubrics-send-email`, `qubrics-token-efficient-usage` and `qubrics-email-for-agents` list an `smx_int_` key with Mailbox permissions or `email.send` beside `smx_mbx_` wherever they list Mailbox or Sending credentials.
- **Proposed lane, text unchanged:** `qubrics-agent-email-inbox`, `qubrics-attachments`, `qubrics-email-for-ai-agents` and `qubrics-management` name `smx_mbx_` or `smx_int_` only where both remain valid.

Every skill below is recorded as compatible with SDK `29ee8550`.

Reviewer: AI source reviewer, Claude Code session `qubrics-pricing-cutover-1364`, on 13 December 2026.

Sources: [SDK diff](https://github.com/qubrics/qubrics-sdk/compare/102b15cecbe71df8c1cca3b3e577806d3a9082cd...29ee85501c47befcc8417d09d71f1401023d0622), qubrics/qubrics-sdk#490, qubrics/qubrics-sdk#491.
