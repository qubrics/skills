# One-key API key model compatibility (qubrics/qubrics#1477)

This review covers the proposed lane at Skills `09f82fdf71a096e853a0fbd27a011d792d954ce3` (qubrics/skills#72) against App `21b34cda9bf12370979ff9fedf52a1e96bda2ae8`, Sending `2f4226655efc05f109b5feda50ed2ca1570aea91` and SDK `a548eb230d2f94f636a3c7c8ab57dacef134488b`. The producer inputs are unchanged by this pull request; only the skill text changed, so each skill gets a new digest.

`scripts/skill-compatibility.mjs` run locally against those inputs lists six proposed entries without a matching review: `qubrics-cli`, `qubrics-email-for-agents`, `qubrics-getting-started`, `qubrics-management`, `qubrics-mcp-setup` and `qubrics-token-efficient-usage`.

## What changed in the skills

- Management guidance accepts `smx_int_` keys or older `smx_root_` keys. Every SDK core accepts both on the Management surface at SDK `a548eb23`: `packages/ts/core/src/auth.ts` (`isTeamKey`), `packages/python/core/qubrics/core/auth.py` (`validate_api_key`, `root`), `go/core/auth.go` (`ValidateAPIKey`), `packages/php/core/src/Auth.php`, `packages/ruby/core/lib/qubrics/core/auth.rb` and `rust/src/core.rs`. The CLI maps `smx_int_` to `integration` and accepts it where `root` is required (`packages/ts/cli/src/key-kind.ts`).
- Mailbox and Sending guidance is unchanged: `smx_mbx_` keys and agent tokens, which is what the SDK clients and CLI accept today. qubrics/qubrics-sdk#468 tracks `smx_int_` on those surfaces.
- `qubrics-getting-started` explains how to create a key: the dashboard, `POST /keys`, or `qubrics management:create-api-key --body '<json>'`, and how to read the catalogue with `GET /permissions` or `qubrics management:list-permissions`. Both commands exist in the CLI at SDK `a548eb23`, and both paths exist in the App OpenAPI document at App `21b34cda`.
- The other edits are wording only. They describe the key model from the App spec (`specs/api-keys-redesign/spec.md`, K-A10 to K-A12) and change no command, flag, tool name or request shape.

## Result

Every command, tool, flag, authentication step and request shape these skills name exists at the reviewed SDK and App revisions. Each skill below is recorded as compatible.

Reviewer: AI source reviewer, Claude Code session `api-keys-redesign-1477`, on 10 December 2026.

Sources: qubrics/qubrics#1477, qubrics/skills#72, qubrics/qubrics-sdk#468.
