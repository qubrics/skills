# CLI 2.1.0 catalogue and retired trigger evals (qubrics/qubrics#1165)

This review covers two proposed-lane instruction changes against SDK `a548eb230d2f94f636a3c7c8ab57dacef134488b`, the `ts-cli-v2.1.0` tag that published `@qubrics/cli` 2.1.0 to npm. The App and Sending producer inputs are unchanged. The published lane stays at Skills `9d8059b10111943ce08860217a27222f43507686`.

`releaseInputs.sdkRevision` moves from `d481266dd8f4c3f3791c4627a05c49d8eee53374` to that tag, so the drift check counts CLI operations from the published package source. At that revision every published and proposed entry other than the two below already has a matching review (`sdk-435-20261209`, `sdk-436-20261209`).

## Changes

- **`qubrics-cli`:** the catalogue line now names published `@qubrics/cli` 2.1.0 instead of a candidate source. The Management count follows the 2.1.0 `oclif.manifest.json` (63 commands; the six additions are the API-key management operations). Mailbox (53) and Sending (8) are unchanged. The line points the six `gateway:*` commands to the `qubrics-gateway` skill, as the `sdk-435-20261209` review already scoped them. The environment and precedence notes (`SKILL.md:99`, `SKILL.md:103`) now name 2.1.0 too. `base-command.ts`, `profiles.ts` and `commands/profiles/set.ts` are byte-identical between `ts-cli-v2.0.0` and `ts-cli-v2.1.0`, so the documented variable order, flag precedence and token-plus-key rejection are unchanged. The only credential change, in `operation-runner.ts`, sends the key as a bearer token for `gateway:*` operations, which this skill hands to `qubrics-gateway`.
- **`qubrics-mailbox-agent`:** `evals/trigger-evals.json` loses three negative trigger cases for scheduling commands that 2.1.0 no longer ships. `SKILL.md` and references are unchanged.
- **Drift check:** `scripts/check-skill-drift.mjs` accepts the `gateway` CLI topic, which the 2.1.0 package declares.

## Skill impact

Both contract digests equal ones already reviewed: `qubrics-cli` at `136433b3…` (`sdk-435-20261209/qubrics-cli.json`) and `qubrics-mailbox-agent` at `7f63b021…` (`sdk-436-20261209/qubrics-mailbox-agent.json`). Only skill bytes changed. Every command, flag, authentication step and request shape the skills name still exists in 2.1.0, so both are recorded as compatible.

Reviewer: AI source reviewer, Claude Code session `calendar-removal-1165`, on 10 December 2026.

Sources: [SDK tag](https://github.com/qubrics/qubrics-sdk/tree/ts-cli-v2.1.0), [CLI 2.1.0 changelog](https://github.com/qubrics/qubrics-sdk/blob/a548eb230d2f94f636a3c7c8ab57dacef134488b/packages/ts/cli/CHANGELOG.md), qubrics/qubrics#1165.
