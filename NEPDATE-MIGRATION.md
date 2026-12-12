# SAMVAT — NepDate migration assessment

## Scope inspected

The supplied `SAMVAT-Premium-Starter.zip` is a small Next.js 15 / React 19 / TypeScript static-export starter. It previously used `@inicrea/bikram-sambat-core` directly in `app/page.tsx`. The calendar grid, converter and live NPT card depended on that package. The supplied project did not contain a populated festival database; its festival view was an explicit empty state. The service worker used cache-first for every GET and removed every origin cache on activation.

This is not a checkout of the deployed site at `https://bspatro.bparash.com.np`. The deployed site was inspected as a public page only. This migration updates the supplied starter source archive, not the remote deployment.

## Dependency assessment

| Package | Inspected version | License | Role | Coverage |
|---|---|---|---|---|
| `nepdate-core` | `1.0.0-rc.1` | MIT | Primary BS/AD engine, date arithmetic, formatting and parsing | BS 1901-01-01 through 2199-12-30 |
| `nepdate-patro` | `1.0.0-rc.1` | MIT | Tithi, events and public-holiday flags | Tithi through BS 2083-12-30; events and holiday data through BS 2084-08-20 |
| `@inicrea/bikram-sambat-core` | retained at `^0.1.3` | Existing package license | Temporary parity-test oracle only; no longer imported by application code | Starter README stated BS 1975–2100 |

The official TypeScript guide documents `NepaliDate.of`, `NepaliDate.fromGregorian`, `NepaliDate.today`, `toGregorian`, `monthLength`, `weekday`, `long`, `monthName`, `NepaliDate.MIN` and `NepaliDate.MAX`. The package is ESM-only, has bundled types, zero dependencies and requires Node 22.12.0 or later. The TypeScript release shown by the official docs is a release candidate (`1.0.0-rc.1`), not a final stable 1.0.0 release. Core and patro must be pinned to the same version.

## Migration design

- Added `lib/calendar.ts` as the single application adapter around NepDate.
- BS → AD uses `NepaliDate.toGregorian()`.
- AD → BS uses `NepaliDate.fromGregorian()` after strict Gregorian ISO validation.
- Month length and weekday positioning use NepDate data, not duplicate tables.
- Today's date is read using `NepaliDate.today('Asia/Kathmandu')`.
- Month names and date labels use NepDate formatting.
- Patro information is kept separate from conversion logic and rendered only within its documented coverage.
- The previous conversion package remains installed solely as a comparison oracle until parity tests can be run successfully. It is not imported by the runtime UI.

## Almanac limitations

Patro is informational and is not affiliated with the Government of Nepal. A holiday flag from Patro must not be presented as a substitute for the current official government holiday notice. No Tithi, Nakshatra, muhurta or astronomical calculation is inferred beyond fields actually supplied by the package. Outside coverage, Patro returns empty information.

## Automated checks added

`tests/calendar-parity.test.mjs` contains:

- published reference date checks;
- selected BS/AD round-trip vectors;
- sampled parity comparisons against the previous package;
- NepDate supported-range and invalid-date checks;
- month-boundary and day-arithmetic checks for the overlapping legacy era.

## Execution status

The package installation attempt timed out in this environment. Consequently, a `package-lock.json` could not be generated here. No dependency installation, automated test, TypeScript typecheck, Next.js production build, static export, browser check, Android installation check or offline device test is claimed as passed. The `.mjs` test and service-worker files passed Node syntax checks, and the TypeScript/TSX files passed a syntax-only transpilation check; these checks do not replace typechecking or a production build. The test suite is included but must be run after dependencies install successfully.

## Install and verify locally

```bash
npm install
npm test
npx tsc --noEmit
npm run build
```

Node.js 22.12.0 or later is required by the current NepDate TypeScript package. Static output is expected in `out/` via the existing Next.js `output: 'export'` configuration.

## Deployment and PWA notes

The manifest and service worker were updated for the revised charcoal/porcelain/champagne visual palette. The service worker now uses network-first navigation with cached fallback, caches same-origin Next.js static assets and icons, and deletes only older `samvat-*` caches. This is an implementation change, not proof of offline readiness; test first-online-load, reload-offline, service-worker update and installed Android behavior on the deployed origin.

## UI refinement: selectable Nepali dates and bilingual presentation

- The default presentation is now a premium light/porcelain theme with champagne-gold accents; dark mode remains available as an alternate theme.
- The BS calendar view now has direct year and month selectors in addition to previous/next navigation and the Today action.
- The BS-to-AD converter now uses year, month and day dropdowns populated from NepDate month-length data instead of free-text BS date fields. The day list updates when year or month changes.
- Common navigation, page headings, calendar labels, converter controls, festival headings, tools and footer copy have English/Nepali translations. The document language attribute follows the selected language, and Gregorian date formatting uses the selected locale.
- This is a UI-level bilingual pass; any event names without a Nepali translation in the source data still fall back to their English name. A full human-reviewed translation catalogue is still recommended.

## Additional validation status for this UI refinement

- TypeScript/TSX syntax transpilation: passed for `app/page.tsx`, `app/layout.tsx` and `lib/calendar.ts` using the globally available TypeScript transpiler.
- `npm install` was attempted but timed out. Consequently, `npm test`, `npx tsc --noEmit` and `npm run build` were not run. This archive is not represented as production-build verified.
