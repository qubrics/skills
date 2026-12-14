# CLI and email-for-agents eval key wording (qubrics#1477 check run 2 gap)

Reviewed 14 December 2026.

Two eval files still graded answers on the old root and mailbox key kinds after #84 and #88:

- `skills/qubrics-cli/evals/evals.json` eval 0 asked for a root profile with an `smx_root_` key, and eval 1 named a root profile for `management:create-domain`. Both now ask for a management profile. Eval 0 grades the same mapping as the skill's Profiles and Preflight sections: `smx_int_` (or an older `smx_root_`) for Management, `smx_int_` with Mailbox permissions, `smx_mbx_` or scoped `smx_agent_` for Mailbox, and `smx_int_` with `email.send`, send-capable `smx_mbx_` or owner-approved Sending-resource `smx_agent_` for Sending.
- `skills/qubrics-email-for-agents/evals/evals.json` eval 0 graded "smx_root_ admin keys" against "smx_mbx_ or smx_agent_ runtime credentials". It now grades the split the skill body teaches: a team key (`smx_int_`, or an older `smx_root_`) provisions the inbox, and a separately scoped runtime credential does the work.

The `qubrics-cli` Profiles section had two lines that also contradicted the `smx_int_` teaching:

- The default profile example read the key from `$QUBRICS_ROOT_KEY`. It now reads `$QUBRICS_INT_KEY`, added to the drift checker's placeholder allowlist beside `QUBRICS_ROOT_KEY` and `QUBRICS_MBX_KEY`.
- `profiles:set` was said to report `key_kind` as `root` or `mailbox`. It now lists `integration` (`smx_int_`), `root` (`smx_root_`) and `mailbox` (`smx_mbx_` or `smx_agent_`), per `packages/ts/cli/src/key-kind.ts:1-21` at SDK `43e405a`.

Source checked: the `qubrics-email-for-agents` body did not change. `evidence/skill-compatibility/reviews/key-gap-1477-20261214/source-review.md` records that the SDK, CLI and MCP accept `smx_int_` keys on Management, Mailbox and Sending at the reviewed SDK revision. No command, tool, flag or request shape changes.
