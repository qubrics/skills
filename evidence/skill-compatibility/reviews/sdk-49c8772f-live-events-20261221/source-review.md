# All skills against qubrics-sdk 49c8772f (qubrics/qubrics#1301)

Reviewed 21 December 2026.

This branch moves `releaseInputs.sdkRevision` from `43e405a0` to `49c8772f1fa54ce0a4db82e54b8b943223c0ae13`, SDK main after the live-events socket helpers (qubrics-sdk#564, #565, #566, #567) and the full event catalogue (#570, #571). The proposed `qubrics-mailbox-agent` and `qubrics-token-efficient-usage` skills name those helpers, which `43e405a0` does not contain. A local `scripts/skill-compatibility.mjs --prepare-candidate` at that SDK commit lists 21 entries without a review: 11 in the published lane (`9d8059b1`) and 10 in the proposed lane.

`49c8772f` is not a release. The SDK release at go-live (qubrics/qubrics#1302) first regenerates the OpenAPI snapshot, so this check must run again at the released SDK commit before skills#100 merges.

Contract changes from `43e405a0` to `49c8772f`. The MCP contract and its OpenAPI copies are byte-identical. The CLI operations contract (`packages/ts/cli/src/generated/operations.ts`) changes in three ways:

- `ocr` (`true` or `false`) is a new optional query parameter on both attachment text operations (qubrics-sdk#545). Omitting it keeps standard extraction. This was already reviewed for `d235c090` in `sdk-545-ocr-550-webhooks-20261219`.
- The `event_type` filter on `management:list-delivery` / `managementListDelivery` also accepts `mailbox.changed` and `message.sent` (qubrics-sdk#570). Every existing value is kept.
- The supplier-order operations now say "provider order" in their descriptions. Command names and parameters are unchanged.

Outside the operations contract, the CLI adds the runtime flag `--socket` to `mailbox:stream-events` (`operation-flags.ts`). The TypeScript (`connectMailboxEvents`), Python (`MailboxEventSocket`), Go (`OpenEventStream`) and PHP (`Qubrics\Mailbox\Realtime\EventStream`) helpers exist at `49c8772f`, and the TypeScript and Python helpers carry the full stream catalogue.

Per skill:

- `mailbox-agent`, both lanes: every command, tool and SDK call it names exists and is unchanged. The proposed lane's **Live events** section names `--socket` and the four helpers, all present at `49c8772f`. The published lane still points live events at `mailbox:stream-events` without `--socket`, which still works over SSE. Both lanes' "OCR is unavailable" line is stale but safe, as recorded on 19 December.
- `token-efficient-usage`, both lanes: same as above. The proposed lane's socket row and **Sync by delta** paragraph name only `mailbox:stream-events --socket`, `connectMailboxEvents`, `mailbox:get-changes` and `last_event_id`, all present.
- `management`, both lanes: it names `management:list-delivery` / `managementListDelivery`, which is unchanged apart from the two added filter values. It does not list the filter's values.
- `agent-email-inbox`, `email-for-ai-agents`, `email-for-agents`, `attachments`, `cli`, `getting-started`, `mcp-setup` and `send-email`, in each lane where they appear: none names an operation, parameter or value that changed. `attachments` names the attachment text calls, whose only change is the optional `ocr` parameter.

Reviewer: AI source reviewer, Claude Code session `qubrics-live-updates-1301`, on 21 December 2026.
