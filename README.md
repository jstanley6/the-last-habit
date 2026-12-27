# The Last Habit

**Small actions, lasting progress.** A survival-themed, offline-first habit tracker for Android, iOS and the web. Daily check-ins earn fictional supplies to restore a refuge, from a first lantern to a signal beacon.

<img src="docs/screenshots/today-mobile.png" alt="Today screen with four completed check-ins" width="320" />

[View the refuge progress screen](docs/screenshots/refuge-desktop.png) · Screenshots captured from the running web app.

## Experience

- Four daily check-ins: water, rest, movement and journaling.
- Earn ten fictional supplies per check-in, once per local calendar day. Undo a check-in with another tap.
- Restore five refuge milestones and review your last seven days, total check-ins and active days.
- Missed days never reduce earned progress. There are no subscriptions, accounts, or paid boosts.
- Save locally, recover from a damaged save when a valid previous snapshot is available.

**Status:** functional source prototype under development. No app-store release is implied.

## Get started

Node 22.18+ or Node 24, npm and the Expo SDK 54 toolchain:

```sh
npm ci
npm run check:paths
npm run test:core
npm run typecheck
npm run lint
npm start
```

Use `npm run android`, `npm run ios` or `npm run web` as appropriate. Native testing requires the platform-specific tools or a compatible Expo Go device. Build web with `npx expo export --platform web`. Serve the export with an SPA fallback to `index.html`. For browser automation, install Chromium with `npx playwright-core install chromium --only-shell`, then run `npm run test:web` (or set `CHROMIUM_PATH` to an existing compatible Chromium binary).

No cloud configuration or payment credentials are required.

## Architecture

| Layer | Responsibility |
| --- | --- |
| `src/domain/habitEngine.ts` | Validated immutable state, daily idempotence, calendar arithmetic, progression |
| `src/domain/progressJournal.ts` | Two alternate save slots, checksums, revision and read-back verification |
| `src/services/habitStorage*.ts` | Device files via Expo FileSystem, browser localStorage on web |
| `src/components/HabitProgressProvider.tsx` | Serializes check-ins and exposes shared UI state, handles failure and recovery |
| `src/app/(tabs)/` | Today and Refuge views |
| `tests/` | Executable domain and persistence regression tests |

Earlier Supabase and Stripe prototypes were removed from the active code; their historical commits remain intact. Neither service is contacted by the current app.

## Data and limitations

Check-ins contain a calendar date and habit identifier, not journal text, health measurements or account identifiers. Data is stored on the current device/browser. The installed mobile app is designed to work without a backend; the web page can perform check-ins while offline after loading, but does not yet have a service worker for offline page reloads. Uninstalling or clearing storage may delete progress. There is no cloud backup, encryption layer, cross-device sync or concurrent-tab write guarantee. The checksum detects accidental corruption rather than malicious alteration. The journal can recover the previous valid save but cannot promise recovery from all device failures. Supply values are fictional and not redeemable.

## Release gate

The core suite contains 18 tests, including 1,000 seeded transitions and real temporary-file recovery checks. The prototype has passed TypeScript, lint, path checks, web export and browser automation. Android/iOS JavaScript bundle exports also complete; these are not native app installs or device tests. GitHub-hosted CI is configured but no successful hosted run is claimed. Before a mobile release, test on real Android and iOS devices: fresh install, repeated taps, app restart, offline mode, date rollover, interrupted writes, small-screen text, accessibility, and storage errors. See [acceptance criteria](docs/ACCEPTANCE.md).

