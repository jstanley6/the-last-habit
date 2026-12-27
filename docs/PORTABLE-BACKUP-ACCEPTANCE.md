# Portable progress backup acceptance

This branch introduces a portable, integrity-checked JSON backup envelope. It is **not** a finished restore UI or a cloud synchronization feature.

## Export

Use `exportBackup(progress)` only after the journal has finished loading and no write is in flight. The caller must provide a platform-appropriate explicit share/save destination. Never claim a backup exists until the destination confirms successful writing.

## Restore

1. Ask the user to choose a file, then read it with a size limit.
2. Call `inspectBackup(raw)` before touching the journal. Reject invalid, tampered or unsupported files.
3. Show the imported timestamp, active days, check-in count, and a clear warning that restoration will replace current progress.
4. Require explicit confirmation; default action is Cancel.
5. Save a separate recovery copy of the current progress and verify it before replacing anything.
6. Restore through an atomic, journal-aware operation that preserves the two-slot revision invariants and rolls back on failure. **Do not** call `saveProgress` with an arbitrary imported revision: its sequential revision contract will reject it.
7. Re-read the journal, verify the restored content, then refresh UI state. On error, retain both the original data and the chosen backup file.

## Security and privacy

This format detects accidental corruption but is not cryptographically authenticated or encrypted. Treat imported JSON as untrusted, do not execute embedded content, and avoid including identifiers, credentials or personal metadata in exported files. Backups can contain sensitive habit history, so user-controlled destinations and clear privacy copy are essential.

## Required acceptance

- Run `npm run test:backup`, `npm run test:core`, `npm run typecheck`, and `npm run lint`.
- Round-trip, tamper, oversized file, unsupported version, bad timestamp, interrupted export, interrupted restore, storage denied, low disk space, repeated restore, and save-after-restore.
- Browser, Android and iOS real file picker/share flows, accessibility and device restart.
- No overwrite until an explicit user confirmation and verified recovery snapshot.
- The current PR is draft until tests run and the restore transaction/UI are integrated.
