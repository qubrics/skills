# PHP smx*int* note in qubrics-getting-started (qubrics#1477)

Reviewed 13 December 2026.

The change adds one sentence to `skills/qubrics-getting-started/SKILL.md` line 48 (and its plugin copies): the PHP SDK does not yet accept `smx_int_` keys on any surface, so PHP callers use the API directly with an `smx_int_` key until the next PHP release.

Source checked:

- Released PHP core `qubrics/core` v3.0.0 (Packagist, published 2026-11-06), `qubrics/qubrics-php-core` tag `v3.0.0`, `src/Auth.php` `assertApiKeySurface`: accepts only `smx_root_`, `smx_mbx_` and `smx_agent_` prefixes and throws for any other key.
- `qubrics/qubrics-sdk` main `packages/php/core/src/Auth.php` (commit `00f3623d`) accepts `smx_int_` on every surface, but no PHP package with it is released.
- TypeScript, Python, Ruby, Go and Rust clients, the CLI and the MCP server are unchanged by this note.

No command, tool, flag or request shape named by the skill changes.
