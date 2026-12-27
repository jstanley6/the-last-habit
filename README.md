# The Last Habit

A mobile app prototype exploring a survival-themed approach to everyday habit logging. The intended product combines daily check-ins with progress and story-driven motivation.

**Current status: unfinished development prototype, not released.**

## Technology

- Expo SDK 54, React Native, TypeScript and Expo Router
- Supabase client and preliminary authenticated habit-logging screen
- Supabase Edge Function scaffolding for a possible future checkout flow

## What exists today

- Expo navigation shell under `src/app/`.
- A habit-logging screen under `src/screens/HabitLogScreen.js` that attempts to insert a signed-in user's selected habit into a Supabase `habits` table (water, sleep, exercise and journal).
- Environment-based Supabase client setup.
- Several placeholder screens and backend functions; authentication, route integration, database policies, subscriptions and end-to-end behavior are **not** accepted or complete.

Do not connect this prototype to real customer data or enable payment operations.

## Local development

Install the project's locked dependencies in a supported Node environment:

```sh
npm ci
npm run check:paths
npm start
```

Expo provides platform-specific start commands in `package.json`. If testing the preliminary Supabase module, use an isolated development project and local environment configuration; copy `.env.example` to `.env` and supply only client-safe values. Never put service-role keys or payment-provider secrets in mobile client configuration.

The configuration paths and source aliases point to the actual `src/` directory. The obsolete starter reset command has been removed from the npm scripts; the original helper remains in source.

## Verification and next milestone

The path check validates tracked image paths and local alias references without installing Expo or connecting to a backend. It does not establish a passing Android/iOS build, authentication, data synchronization, accessibility, or checkout security.

Next milestone: original daily habit interface and local-only experience, then testable account/data synchronization with verified database access policies. Keep paid features disabled until the core app and backend are accepted.
