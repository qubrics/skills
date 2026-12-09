# SDK API-key management, spend limit and Phase 1 wording compatibility

This review compares SDK `637eab67` (the last accepted release) with `5cc7682af3cd03fa18db01726084ea1a7123a90c` (qubrics-sdk#436 merged). It checks them against the published lane at Skills `9d8059b10111943ce08860217a27222f43507686` and the proposed lane at Skills main. The App and Sending producer inputs are unchanged across the comparison.

## Contract changes in the Management OpenAPI snapshot

- **New operations (#433):** `GET/POST /keys`, `GET/PATCH/DELETE /keys/{public_id}` and `GET /permissions`, with new schemas `TeamKey*`, `CreateTeamKeyRequest`, `UpdateTeamKeyRequest`, `PermissionCatalogueResponse` and `KeySpendLimitError`.
- **Per-key `spend_limit` (#436):** an optional, nullable field on key create, update and response.
- **Send policies:** the `scope` enum on `GET/PUT /mailbox-send-policies/{scope}/{public_id}` drops `api_key` and `oauth_grant`. Team and inbox policies remain. The descriptions of `GET /mailbox/sender-choices` and `GET /mailboxes` now say "team and inbox policies" and "mailboxes your credential can access".
- **Wording only:** two 403 descriptions drop the retired "Free plan limits are fixed; upgrade to Pro" text (qubrics/qubrics#1748, Phase 1 pricing cutover #1364). The 403 and 404 descriptions on mailbox usage were reworded.
- **Enums:** `ApiError.error.code` gains values, and `MailboxDraft.failure_code` gains the draft failure codes. Both are additive response enums.

## Skill impact

Both lanes were searched for every changed surface: `mailbox-send-polic`, `send policy`, `credential policy`, `oauth_grant`, an `api_key` scope, `/keys`, `spend limit`, `failure_code`, `rate_limit_exceeded`, `validation_error`, `upgrade to Pro`, `Free plan`, `Pro plan`, `$7` and `footer`.

- **Published lane (9d8059b1):** no skill references any changed surface.
- **Proposed lane (main):** the only hit is the `qubrics-token-efficient-usage` routing table row "Manage domains/mailboxes/keys". It routes key management to the Management MCP and CLI/SDK, and still holds now that key operations exist there. `qubrics-gateway` mentions key spend limits in its evals only and already has a review.
- **No retired pricing:** no skill in either lane states Free/Pro plan pricing or the attribution footer.

The changes add operations and optional fields, widen response enums and reword descriptions. The one narrowing is the send-policy `scope` enum, and no skill instructs credential-scoped send policies. Every skill's existing instructions, tool choices, authentication and request shapes remain valid, so each skill below is recorded as compatible with no instruction change.

Reviewer: AI source reviewer, Claude Code session `qubrics-pricing-cutover-1364`, under operator decision A on 9 December 2026. The reviewer compared the SDK snapshots and the selected skill sources at both lane revisions.

Sources: [SDK diff](https://github.com/qubrics/qubrics-sdk/compare/637eab67...5cc7682af3cd03fa18db01726084ea1a7123a90c), qubrics/qubrics-sdk#433, qubrics/qubrics-sdk#436 and qubrics/docs#133.
