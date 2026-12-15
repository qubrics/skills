# SDK resource limit request compatibility (qubrics/qubrics#1364)

This review compares SDK `a548eb230d2f94f636a3c7c8ab57dacef134488b` (the accepted release input) with `ce15e84f2bd0b77c598ef8c704ca872dac0c8aff` (qubrics-sdk#476 merged). It checks them against the published lane at Skills `9d8059b10111943ce08860217a27222f43507686` and the proposed lane at Skills `a556085`. The App (`21b34cda9bf12370979ff9fedf52a1e96bda2ae8`) and Sending (`2f4226655efc05f109b5feda50ed2ca1570aea91`) producer inputs are unchanged.

The release guard at SDK `ce15e84f` (Release Please run 48744434005) failed on `published/sendmux-cli`. A local run of `scripts/skill-compatibility.mjs` against the same inputs lists two entries without a matching review: `published/sendmux-cli` and `proposed/qubrics-cli`. Every other entry, including every MCP-backed skill, still matches an accepted review.

## Contract changes in the selected SDK surfaces

- **CLI operations (additive):** `packages/ts/cli/src/generated/operations.ts` gains one Management operation, `managementRequestResourceLimitIncrease` (`management:request-resource-limit-increase`, `POST /limits/{resource_type}/request-increase`, root key, optional `Idempotency-Key`). It has a matching command file under `packages/ts/cli/src/commands/management/`. Existing operations are unchanged.

## Skill impact

Both CLI skills were searched for `limit`, `request-increase`, `resource_type` and the Management command table.

- `sendmux-cli` and `qubrics-cli` name no limit-increase command. They route command discovery through `--help` (`qubrics-cli/SKILL.md:141`), and their key-kind table already maps `management:*` to root or integration keys (`qubrics-cli/SKILL.md:115`), which matches the new operation's `requiredKeyKind: root`.
- The `qubrics-cli` catalogue counts 63 Management commands for published `@qubrics/cli` 2.1.0. That statement stays true for 2.1.0. The next CLI release adds one command, and the count refresh follows that publish.

The change adds one operation. Every skill's existing instructions, commands, authentication and request shapes remain valid, so each skill below is recorded as compatible with no instruction change.

Reviewer: AI source reviewer, Claude Code session `qubrics-pricing-cutover-1364`, on 11 December 2026.

Sources: [SDK diff](https://github.com/qubrics/qubrics-sdk/compare/a548eb230d2f94f636a3c7c8ab57dacef134488b...ce15e84f2bd0b77c598ef8c704ca872dac0c8aff), qubrics/qubrics-sdk#476.
