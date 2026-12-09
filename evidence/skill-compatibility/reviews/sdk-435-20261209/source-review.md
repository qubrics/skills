# SDK Gateway surface compatibility (qubrics-sdk#435)

This review compares SDK `5cc7682af3cd03fa18db01726084ea1a7123a90c` (the last accepted release) with `3ce32835bee5382de44668aebc3fba1b5b856eb3` (qubrics-sdk#435 merged, issue qubrics/qubrics#1372). It checks them against the published lane at Skills `9d8059b10111943ce08860217a27222f43507686` and the proposed lane at Skills `51796b51067b9799890104b0e967f414029763f4`. The App and Sending producer inputs are unchanged.

The release guard at SDK `3ce32835` (Release Please run 48229697777) failed on `published/sendmux-cli`. A local run of `scripts/skill-compatibility.mjs` against the same inputs lists four entries without a matching review: `published/sendmux-cli`, `published/sendmux-token-efficient-usage`, `proposed/qubrics-cli` and `proposed/qubrics-token-efficient-usage`.

## Contract changes in the selected SDK surfaces

- **CLI operations (additive):** `packages/ts/cli/src/generated/operations.ts` gains six Gateway operations: `validateEmail`, `search`, `execute`, `getSupplierOrder`, `setSupplierOrder` and `listUsage`. Each has a matching `gateway:*` command under `packages/ts/cli/src/commands/gateway/`. Existing operations are unchanged.
- **CLI runner (additive):** `packages/ts/cli/src/operation-runner.ts` registers the Gateway client factory beside the Sending, Mailbox and Management factories. The existing surfaces resolve the same way as before.
- **TypeScript retry (narrowing):** `shouldRetryResponse` in `packages/ts/core/src/retry.ts` no longer replays a request whose JSON error has `code: "supplier_rate_limited"`. `openapi-gateway.json` requires a new `Idempotency-Key` after that response, because the old key replays the same 429. Every other retry decision is unchanged.

## Skill impact

Both lanes were searched for `gateway`, `retry`, `idempoten`, `rate limit`, `429`, `supplier`, `validate-email` and `execute`.

- **CLI skills:** `sendmux-cli` and `qubrics-cli` reference only Sending, Mailbox and Management commands. `qubrics-cli/SKILL.md:181` scopes its multi-surface guidance to those three surfaces. Gateway helpers are covered by `qubrics-gateway` (`skills/qubrics-gateway/SKILL.md:105`). Every command, flag and auth step these skills name still exists unchanged.
- **Token-efficient-usage skills:** the retry guidance ("prefer SDK retry helpers only for safe reads or idempotent writes", `SKILL.md:284`) still holds. The SDK change only stops one same-key replay, the skills never instruct retrying a supplier rate limit with the same key, and they name no Gateway call.

The changes add operations and narrow one retry case. Every skill's existing instructions, tool choices, authentication and request shapes remain valid, so each skill below is recorded as compatible with no instruction change.

Reviewer: AI source reviewer, Claude Code session `infra-migration-g-1372-opus`, on 9 December 2026. The four-entry set was confirmed independently by session `qubrics-pricing-cutover-1364` against the same Skills and SDK revisions.

Sources: [SDK diff](https://github.com/qubrics/qubrics-sdk/compare/5cc7682af3cd03fa18db01726084ea1a7123a90c...3ce32835bee5382de44668aebc3fba1b5b856eb3), qubrics/qubrics-sdk#435.
