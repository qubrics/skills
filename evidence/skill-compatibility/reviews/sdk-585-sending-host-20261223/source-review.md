# Attachments, CLI, getting-started and send-email skills against qubrics-sdk a391c047 (qubrics/qubrics#2399)

Reviewed 23 December 2026.

The qubrics-sdk release-please guard (run 51087132943, SDK `a391c047885982a83b544d570e4636bd62b7ea14`) failed on `proposed/qubrics-attachments`, contract `02f7607b`. A local `scripts/skill-compatibility.mjs --inspect-candidate` against SDK `9ffc8d5c` and SDK `a391c047` shows four contracts that differ: `attachments`, `cli`, `getting-started` and `send-email`, in both the published lane (`9d8059b1`) and the proposed lane.

Contract changes since the last reviewed SDK (`9ffc8d5c`), all from qubrics-sdk#585:

- The Sending SDKs and the CLI now default to `https://api.qubrics.com/v1` instead of `https://smtp.qubrics.com/api/v1`. An explicit base URL or a profile's base URL still wins, and the old address still works.
- `sendingCompleteAttachmentUpload` keeps going to `https://smtp.qubrics.com/api/v1` when the client is on the default address, because `api.qubrics.com` does not serve that call. The TypeScript package exports a wrapper for this and the CLI command calls it.
- The public Sending document call reads `/emails/openapi.json` instead of `/openapi.json`. `sendingGetOpenApiSpec` and `sending:get-open-api-spec` keep their names and arguments.
- The `managementGetConnection` description now covers credentials that can only send. Its name, arguments and response are unchanged.

Per skill:

- `attachments`: its HTTP examples give full URLs that are unchanged. Its CLI and SDK file helpers call `sendingUploadAttachment`, which the new default address serves. Its presigned upload uses the exact URL returned by the upload intent, never a client default.
- `cli`: every command it names is unchanged. It states the base URL order (`--base-url`, environment, profile) and never states the built-in default.
- `getting-started`: its connection table pairs `sending:get-connection` with `GET https://smtp.qubrics.com/api/v1/me` (proposed) or `GET https://smtp.sendmux.ai/api/v1/me` (published). That request still works. The CLI command now sends the same request to `https://api.qubrics.com/v1/me`; a live check on 22 December 2026 returned the same answer from `api.qubrics.com` and `smtp.qubrics.com` for a mailbox key. `sending:get-open-api-spec` is unchanged for the caller.
- `send-email`: its HTTP example gives a full URL that is unchanged. Its CLI and SDK examples set no base URL and send through the new default.

No skill text changes in this review. Naming `api.qubrics.com` in the getting-started table is a wording follow-up.

Reviewer: AI source reviewer, Claude Code session `infra-migration-g-2399`, on 23 December 2026.
