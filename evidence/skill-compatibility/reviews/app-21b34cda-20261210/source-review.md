# App contract re-pin to 21b34cda (qubrics/qubrics#1165)

This review moves the App producer input from `06a1d50eeb483e8a4c6aeb8da64832c5d3dc5a7e` (11 November) to `21b34cda9bf12370979ff9fedf52a1e96bda2ae8`, the newest App `main` commit with a green `deploy.yml` run (which includes `pnpm spec:check`, so the committed `openapi/openapi-app.json` equals `scripts/emit-openapi-spec.ts` output). The retired scheduling surface left the App OpenAPI at `ac0c848e` (#1171). SDK `a548eb230d2f94f636a3c7c8ab57dacef134488b` and Sending `2f4226655efc05f109b5feda50ed2ca1570aea91` are unchanged. Lanes: published Skills `9d8059b10111943ce08860217a27222f43507686` (v1.8.2) and the proposed head of this change.

## Export

- `contracts/app-21b34cda-20261210/app-openapi.json`: the committed snapshot at that revision.
- `app-policy.json`: `producerPolicy()` from `ja-k8s` `AA-infrastructure/k3s/scripts/skill-policy.mjs` over the App source at that revision. The same helper reproduces the old pinned fingerprints exactly at `06a1d50e`. The runtime part came from a live read-only `kubectl get` of ConfigMap `sendmux/sendmux-app-env` (context `sendmux-prod-master1`, resourceVersion `170220425`): `AGENT_AUTH_DURABLE_READ_REGISTRATION_ENABLED` is `"true"`, as before (`valuesSha256` unchanged). The App's `fly.app.toml:37` sets the same value.
- `app-export.json`: binds revision, source tree, `pnpm-lock.yaml`, OpenAPI and policy hashes.

## Contract changes in the selected App surfaces

- **Retired scheduling surface:** the `oauth2` security scheme drops its two scheduling scopes. Webhook schemas, `WebhookEventPayload` and `managementListDelivery` drop one retired event type and its two payload schemas.
- **Additive responses:** `mailboxUploadAttachment` documents `429` with `Retry-After` for the hourly upload limit. `managementGetEmailMetrics` documents `503` with `Retry-After`. `ApiError.error.code` gains `key_spend_limit_exceeded`.
- **Wording and examples:** `managementListMailboxes` now says it lists the mailboxes the credential can access. Webhook and domain-record examples use Qubrics names. `MailboxDraft.failure_code` expresses the same nullable enum as `anyOf`.
- **Policy fingerprints:** all four groups change. The selected agent-auth sources add an IPv6 /56 registration rate-limit key, hold invite rate-limit reservations in the transaction, drop the two scheduling scopes from pre- and post-claim scope lists, give Phase 1 self-serve teams the signup credit at registration and claim, enqueue durable cleanup on revocation, schedule onboarding retries on the database clock, skip mailbox credential work for identity-only token checks, and accept operation-scoped permissions alongside `mailbox.read` and `email.send`. Request shapes, commands, token formats and the documented registration, invite, claim and revocation steps are unchanged.

## Skill impact

Every lane was searched for the changed operations, `Retry-After`, `429`, `503`, metrics, list-mailboxes, plan, credit, quota, claim, invite, webhook event types and the removed scopes. No published or proposed skill names a removed scope, event or schema. `qubrics-getting-started` uses `managementListMailboxes` with `limit=1` as a permission check, which still holds. The attachments and management skills make no promise the new `429` or `503` responses contradict, and no skill states plan, credit or quota amounts. Each skill below is recorded as compatible with no instruction change. `qubrics-gateway` selects no App surface and keeps its review.

Reviewer: AI source reviewer, Claude Code session for qubrics/qubrics#1165, on 10 December 2026.
