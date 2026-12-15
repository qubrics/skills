# One-key wording across skills (qubrics#1477 check run 1 gap)

Reviewed 14 December 2026.

Skill text, evals and the OpenClaw manifest stop teaching root and mailbox key kinds for new work. New keys are `smx_int_` keys with scopes and resources; older `smx_root_` keys keep Management access; `smx_mbx_` keys are the mail password option (full access to one hosted mailbox, IMAP/SMTP).

Source checked:

- App `src/server/api-keys.ts` (`resolveApiKeyScopes`) accepts raw permission scopes such as `email.send`, `email.receive` and `mailbox.read`; `CreateTeamKeyRequest` requires `name` and `scopes` and accepts `resources` of `{type, id}` with type `mailbox`.
- CLI `management:create-api-key` and `management:create-mailbox-key` exist; the CLI key kinds are `root`, `integration` and `mailbox` (`packages/ts/cli/src/key-kind.ts` at the reviewed SDK revision), and the quoted wrong-key error is `base-command.ts`'s message.
- SDK, CLI and MCP accept `smx_int_` keys on Mailbox and Sending at the reviewed SDK revision.

No command, tool, flag or request shape named by these skills is removed; the management skill adds a `management:create-api-key` example and keeps the `management:create-mailbox-key` example for mail clients.
