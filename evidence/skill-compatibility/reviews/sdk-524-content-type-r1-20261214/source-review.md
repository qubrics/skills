# qubrics-email-for-agents after v2.0.24 (qubrics-sdk#524, qubrics/qubrics#1536)

Reviewed 14 December 2026.

Skills v2.0.24 (#93) changed one assertion in `skills/qubrics-email-for-agents/evals/evals.json`. The output now separates the team key that provisions the inbox (`smx_int_`, or an older `smx_root_`) from the runtime credential (a separately scoped `smx_int_` or `smx_mbx_` key, or an `smx_agent_` token). That changed the skill digest to `7364d62c`. `SKILL.md` is byte-identical to v2.0.23.

The qubrics-sdk `publish-npm` guard for `ts-cli-v2.2.3` (run 49191745053, SDK `29131abfc5c0a2f0b2f0bcc57349b1e4f9e2e041`) failed on `proposed/qubrics-email-for-agents`, contract `9195e622`. A local run of `scripts/skill-compatibility.mjs` against SDK `29131abf` and Skills `667b102f` lists only this entry without a review.

The contract change is the attachment `content_type` description from qubrics-sdk#524, reviewed in `../sdk-524-content-type-20261214/source-review.md`. This skill never mentions `content_type`. The new assertion names key prefixes that SDK `29131abf` accepts on Mailbox and Sending (`smx_int_`, `smx_mbx_`, `smx_agent_`) and on Management (`smx_int_`, `smx_root_`). No command, tool, flag or request shape it names changed.

Reviewer: AI source reviewer, Claude Code session `qubrics-rebrand-finish-1536`, on 14 December 2026.
