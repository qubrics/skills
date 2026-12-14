# Attachment content_type description (qubrics-sdk#524, qubrics/qubrics#1536)

This review compares SDK `43e405a02bef470853d1f9a418fc9494901619ca` (the revision the `key-gap-1477-20261214` records reviewed) with `1ceba72d7f9bb305f24a54cf7a5bba3446fc50da`. It checks them against the published lane at Skills `9d8059b10111943ce08860217a27222f43507686` and the proposed lane at Skills `fd0740a7bdbcd2464811b49ee2d02a7ec32af6f0` (v2.0.22). The App (`21b34cda9bf12370979ff9fedf52a1e96bda2ae8`) and Sending (`2f4226655efc05f109b5feda50ed2ca1570aea91`) producer inputs are unchanged.

The release guard at SDK `1ceba72d` (Release Please run 49189340230) failed on `proposed/qubrics-attachments`. A local run of `scripts/skill-compatibility.mjs` against the same inputs lists six entries without a matching review: `qubrics-attachments`, `qubrics-email-for-agents` and `qubrics-mailbox-agent` (proposed), and `sendmux-attachments`, `sendmux-email-for-agents` and `sendmux-mailbox-agent` (published).

## Contract change in the selected SDK surfaces

- **Attachment `content_type` (description only):** qubrics-sdk#524 regenerated the Mailbox clients from the App OpenAPI at qubrics `b0b439aa`. The two attachment `content_type` string properties in `openapi-app.json` gain a description and an example: a bare media type in `type/subtype` form, such as `application/pdf`, up to 255 characters, with parameters such as `; charset=utf-8` rejected with 422 `validation_error`. The type stays `string`.
- **MCP contract:** `packages/python/mcp/qubrics/mcp/mcp-contract.json` is regenerated from that snapshot, and its package version moves from 3.2.1 to 3.2.4.

No command, tool, flag, request field or response shape is added or removed.

## Skill impact

- **Attachments (`qubrics-attachments`, `sendmux-attachments`):** every `content_type` value these skills show is the bare `application/pdf`: the CLI `--query content_type=application/pdf`, the curl JSON body, the MCP argument and the eval expectations. None adds a parameter. Their only other guidance is "Set the best `Content-Type`; let Qubrics return the real validation error if a file is rejected", which still holds.
- **Mailbox agent (`qubrics-mailbox-agent`, `sendmux-mailbox-agent`):** the presigned-upload example uses `"content_type": "application/pdf"`, and the prose lists `content_type` as a required argument. Both stay valid.
- **Email for agents (`qubrics-email-for-agents`, `sendmux-email-for-agents`):** these skills never mention `content_type`. They depend on the Mailbox contract only through tools whose shapes are unchanged.

Every skill below is recorded as compatible with SDK `1ceba72d`.

Reviewer: AI source reviewer, Claude Code session `qubrics-rebrand-finish-1536`, on 14 December 2026.

Sources: [SDK diff](https://github.com/qubrics/qubrics-sdk/compare/43e405a02bef470853d1f9a418fc9494901619ca...1ceba72d7f9bb305f24a54cf7a5bba3446fc50da), qubrics/qubrics-sdk#524.
