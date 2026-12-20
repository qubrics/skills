# smx_int_ runtime and eval key wording (qubrics#1477 check run 3 gap)

Reviewed 21 December 2026.

Check run 3 found one skill line and nine eval lines that still taught or graded only the older key kinds:

- `skills/qubrics-email-for-agents/SKILL.md:38` said runtime agent work uses a new `smx_mbx_*` key. It now names a new `smx_int_*` key limited to that mailbox, with an `smx_mbx_*` mail password key as the alternative. Line 147 made the same claim in the credential-scope branch and now names the same mailbox-limited `smx_int_*` key. Both now match line 77 of the same skill and `qubrics-management` `SKILL.md:143,193`.
- `skills/qubrics-management/evals/evals.json` eval 0 graded an `smx_root_` key for management calls, and eval 3 reserved `smx_root_` for owner-administered work. Both now grade a team key (`smx_int_`, or an older `smx_root_`), matching the skill's description and line 12.
- `skills/qubrics-send-email/evals/evals.json` evals 0 and 1, and `skills/qubrics-token-efficient-usage/evals/evals.json` eval 0, now accept an `smx_int_` key with `email.send` beside a send-capable `smx_mbx_` key or owner-approved Sending-resource `smx_agent_` token, matching `qubrics-send-email` `SKILL.md:24,50,100` and `qubrics-token-efficient-usage` `SKILL.md:135`.
- `skills/qubrics-mailbox-agent/evals/evals.json` eval 0 now accepts an `smx_int_` key with Mailbox permissions, matching `qubrics-mailbox-agent` `SKILL.md:12,47`.

Source checked at SDK `43e405a`: `packages/ts/core/src/auth.ts`, `packages/python/core/qubrics/core/auth.py`, `packages/ruby/core/lib/qubrics/core/auth.rb` and `rust/src/core.rs` accept `smx_int_` keys on Mailbox and Sending. No command, tool, flag or request shape changes.
