# The Last Habit — acceptance criteria

## Core
- Fresh install opens First Light with no completed habits and zero supplies.
- Each of four check-ins increments supplies by ten once; repeat checks are idempotent and tapping a completed habit deliberately undoes it.
- All five milestones unlock at 0, 40, 100, 180 and 300 supplies. Undo adjusts the milestone; missed dates do not.
- Yesterday's progress remains; a new calendar date starts unchecked.
- Invalid records never silently reset. A damaged latest save falls back to the older valid snapshot; two damaged slots fail closed. A write failure reloads and reports the actual last recoverable state.
- No app login, remote database, payment UI or service credentials are required.

## Platform acceptance
- Android and iOS: clean install, complete two habits, kill and reopen, verify persistence, undo, then reopen again.
- Test with airplane mode, interrupted writes, date rollover and a low-storage condition; no crash or false confirmation.
- Web: check local persistence after reload; validate phone and desktop layout, keyboard controls, focus, accessible checkbox states, and storage-disabled failure.
- Test native screen-reader navigation and large text on real devices.
- Confirm all release icons are original branded assets. Existing starter icons remain until the branding pass.
- No production listing or release before platform acceptance and metadata review.

## Known limits
Single active writer supported. No cross-device sync, backup/export, history editing, custom habits or account system. Web check-ins work after loading offline; offline page reload is not supported without a service worker. Actual native-device behavior must be verified separately from passing pure-core tests and web export.

## Verification record — 2026-12-26

- 18 automated core cases passed (including 1,000 seeded transitions).
- Path checks, TypeScript, lint and web export passed locally.
- Chromium smoke passed: four check-ins offline, milestone unlock, reload, undo, tab navigation, mobile/desktop layout, damaged-save recovery, two damaged slots and blocked storage fail closed; zero page errors or external requests in the primary scenario.
- Android and iOS JavaScript export passed; native install, native persistence, accessibility device checks, and store release are not run.
- Hosted CI not run; local results are not a hosted workflow status.
