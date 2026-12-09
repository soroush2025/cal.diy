# Farsi (fa) and RTL support in this fork

This document covers the `fa-rtl` branch of the Cal.diy fork. It is written for maintainers who run the fork, merge upstream changes, or add translations.

## 1. Overview

The fork adds four things on top of upstream Cal.diy:

- **`fa` locale registration.** `fa` is a configured target in `i18n.json` and has a translation file at `packages/i18n/locales/fa/common.json`.
- **Full Farsi translations.** `fa/common.json` has the same 4,718 keys as `en/common.json`. Hard-coded English strings found in the shell, booker, bookings, settings and event types were moved to `t()` keys (Phase 3 and Phase 4).
- **RTL layout.** Physical CSS classes were replaced with logical ones (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`), directional icons were mirrored, and a Radix/Base UI direction provider was added so primitives follow the reading direction. Surfaces covered: shell, booker, bookings, event types, availability, settings, weekly calendar view.
- **Configurable default locale.** `DEFAULT_LOCALE` sets the locale used when the user has no saved locale and the browser sends no usable `Accept-Language` (Phase 5.1).

Dates for `fa` use the Jalali (Persian) calendar everywhere: the booker month grid, admin date pickers, bookings lists, the success page and emails (Phase 6). `getCalendarSystem(locale)` in `packages/lib/intlLocale.ts` is the single switch; calendar arithmetic lives in `packages/lib/jalali.ts` (ICU's 33-year rule, no dependency). Other locales stay Gregorian. There is no per-user calendar setting.

## 2. Setup

### Docker production stack

The production stack is defined in `docker-compose.yml`. The `calcom` service builds from the repo `Dockerfile` and reads runtime variables from `.env` (`env_file: .env`).

```bash
cp .env.example .env          # then edit .env; never commit it
docker compose build calcom   # build the app image
docker compose up -d          # start the stack
```

Open the app on `http://localhost:3000` (default `NEXT_PUBLIC_WEBAPP_URL`). To publish it on another host port, set `CALCOM_HOST_PORT` in `.env` (for example `9000`) and point `NEXT_PUBLIC_WEBAPP_URL`, `NEXT_PUBLIC_WEBSITE_URL`, `NEXTAUTH_URL`, `NEXT_PUBLIC_EMBED_LIB_URL` and `ALLOWED_HOSTNAMES` at the public address, then rebuild. Set `NEXT_PUBLIC_DISABLE_SIGNUP=true` on a public address.

Notes:

- The `calcom` build args pass `NEXT_PUBLIC_*` values from `.env` into the image. Changing a `NEXT_PUBLIC_*` value needs a rebuild.
- `DEFAULT_LOCALE` is read at runtime on the server (`process.env.DEFAULT_LOCALE` in `packages/features/auth/lib/getLocale.ts`). It is listed in `turbo.json` so that turbo tracks it, but it does not need an image rebuild. After changing it in `.env`, run `docker compose up -d calcom` to recreate the container.
- If `apt-get` cannot reach the Debian mirror during the build because the local Docker client proxy config lists it in `noProxy`, pass the proxy and an override for that build only, for example `docker compose build --build-arg http_proxy=http://172.17.0.1:8118 --build-arg https_proxy=http://172.17.0.1:8118 --build-arg no_proxy=localhost,127.0.0.1 calcom`. See `ai/OUT_OF_SCOPE.md` items 8 and 73.

### Default locale (`DEFAULT_LOCALE`)

| Variable | Where it is set | Meaning |
|----------|-----------------|---------|
| `DEFAULT_LOCALE` | `.env` (commented example in `.env.example`) | Locale used when no saved locale or `Accept-Language` is present. Example: `DEFAULT_LOCALE=fa`. |

Resolution order in `getLocale` (`packages/features/auth/lib/getLocale.ts`):

1. The `locale` claim in the user's session token (saved user locale), if present.
2. `Accept-Language` from the request, matched against `i18n.locales`.
3. If there is no `Accept-Language` header and `DEFAULT_LOCALE` is set and supported, `DEFAULT_LOCALE`.
4. If `Accept-Language` is set but unsupported, `DEFAULT_LOCALE` when set, otherwise the raw requested value (see `ai/OUT_OF_SCOPE.md` item 51).

An unsupported `DEFAULT_LOCALE` value is ignored, so a typo cannot produce a locale with no translations.

### Switching a user to Farsi

- For a signed-in user, the saved locale in the session token is used first. Changing the language under Settings → My account → General (`/settings/my-account/general`) updates it.
- For a new or signed-out visitor, the browser language decides. Setting the browser language to Persian (`fa`) selects the Farsi UI.
- For an instance-wide Farsi default, set `DEFAULT_LOCALE=fa` in `.env` and recreate the `calcom` container.

## 3. Where things live

Translation and locale registration:

| Path | Purpose |
|------|---------|
| `i18n.json` | Locale targets. `fa` is listed in `targets`. |
| `packages/i18n/locales/en/common.json` | English source strings (upstream). |
| `packages/i18n/locales/fa/common.json` | Farsi translations. |
| `packages/i18n/next-i18next.config.js` | next-i18next configuration. |
| `packages/i18n/validateLocale.ts` | Locale validator library (Persian character and token checks). |
| `packages/i18n/scripts/validate-locale.ts` | Validator CLI. |
| `packages/lib/i18n.ts` | Shared i18n helpers. |
| `packages/lib/intlLocale.ts` | Maps app locale tags to `Intl` tags (for example `fa_IR` handling). |
| `packages/dayjs/locales.ts` | dayjs locale loading. |
| `packages/lib/dateTimeFormatter.ts` | Locale-aware date formatting. |
| `packages/features/auth/lib/getLocale.ts` | Locale resolution and `DEFAULT_LOCALE`. |
| `docs/fa-glossary.md` | Persian terminology decisions. |

RTL and layout:

| Path | Purpose |
|------|---------|
| `apps/web/app/layout.tsx` | Root `dir` and `lang` attributes. |
| `apps/web/styles/globals.css` | Global RTL styles. |
| `apps/web/modules/shell/**` | Sidebar, navigation and user menu (mirrored). |
| `packages/features/bookings/Booker/**` | Public booking page. |
| `packages/ui/components/**` | Shared UI primitives and form controls (logical properties, direction-aware dropdowns, tabs, radios and tooltips). |

Tests:

| Path | Purpose |
|------|---------|
| `packages/i18n/validateLocale.test.ts` | Validator unit tests. |
| `apps/web/playwright/locale.e2e.ts` | Playwright test for the Persian locale. |

The `ai/` folder (`ai/TASKS.md`, `ai/OUT_OF_SCOPE.md`) is the work log for this fork and lists per-step findings.

## 4. Maintenance

### Adding new strings

1. Add the key to `packages/i18n/locales/en/common.json` (upstream file).
2. Add the same key with a Farsi value to `packages/i18n/locales/fa/common.json`.
3. Use `t("key")` in the UI. Do not hard-code English text in JSX.
4. Run the validator:

   ```bash
   npx ts-node --transpile-only packages/i18n/scripts/validate-locale.ts fa
   ```

   Use `--json <file>` for a machine-readable report. The validator checks Persian character usage and nesting and variable tokens. Fix every error it reports.

### Finding missing or extra keys

Compare the key sets of the two files (run from the repo root; requires `jq`):

```bash
comm -3 \
  <(jq -r 'paths(scalars) | join(".")' packages/i18n/locales/en/common.json | sort) \
  <(jq -r 'paths(scalars) | join(".")' packages/i18n/locales/fa/common.json | sort)
```

Lines with a leading tab are keys in `fa` only. Lines with no leading tab are keys in `en` only, which means `fa` is missing them. Translate those keys and re-run the validator.

Count check: `jq '[paths(scalars)] | length' <file>` should match for both files (4,718 at the end of Phase 3).

### Merging upstream changes

1. Fetch upstream and merge (or rebase a feature branch) into `fa-rtl`. Do not force push shared branches.
2. Resolve `packages/i18n/locales/en/common.json` conflicts by keeping upstream's English text, then update `fa/common.json` for every new or changed key.
3. Re-run the key comparison above and the validator.
4. Watch for upstream reintroducing physical classes (`ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right`, `left-`, `right-`, `rtl:space-x-reverse`) in the surfaces listed in section 3. Prefer the logical equivalents.
5. Run `TZ=UTC yarn test` on the full suite before merging. Per-subset test runs missed a broken mock in the past (`ai/OUT_OF_SCOPE.md` item 27).

### Checking RTL regressions

- Playwright: `apps/web/playwright/locale.e2e.ts` covers the Persian locale. Run only this spec with `yarn e2e apps/web/playwright/locale.e2e.ts`. See `ai/OUT_OF_SCOPE.md` item 49 for the current `webServer` limitation.
- Visual check: compare LTR and RTL screenshots of each surface (the phase 4 approach). Look at the shell sidebar, booker, bookings list, event type tabs, availability, settings toggles and the weekly calendar.
- Static check: search for physical classes in changed files, for example:

  ```bash
  rg -n "\b(ml|mr|pl|pr)-[0-9]|text-(left|right)|space-x-" apps/web/modules packages/features packages/ui/components
  ```

  Some hits are intentional (for example `dir="ltr"` containers, URL prefixes). Check each hit.

Run the project checks before pushing: `yarn type-check:ci --force`, `yarn biome check --write .` on the changed files only (see `ai/OUT_OF_SCOPE.md` item 31 about `--write` on whole files), and the tests above.

## 5. Known limitations

- **Jalali calendar.** fa is always Jalali; there is no per-user switch and the week still starts on the user's saved `weekStart` (default Sunday, not Saturday; item 71). The booker `month` URL param holds the first day of the Jalali month (`YYYY-MM-DD`); an old `YYYY-MM` link opens the Jalali month that contains the 1st of that Gregorian month (item 69).
- **Mixed digits.** Most labels now use Persian digits in fa (weekly view, booker time slots, email subjects). A few remain Latin: disabled day numbers in the booker calendar, the 12h/24h toggle and the location count (`ai/OUT_OF_SCOPE.md` items 64, 65). Editable time and number inputs keep ASCII by design (item 30).
- **Untranslated or English strings remain** on admin and playground pages (item 39) and in the admin feedback email subject (item 57).
- **Not verified visually.** Org onboarding modals were converted but are not reachable with the seed data (item 17). The booker duration selector for multi-duration events may look clipped in fa (item 66).
- **Emails.** Emails take direction and language from the recipient's locale (`<html lang dir>`), and subjects use the event title with Intl dates. The "[Action Required]" broken-integration email is sent on self-hosted stacks without a configured video app; that is upstream behaviour.
- **Radix slider.** The avatar zoom slider gets `dir` directly because its Radix package bundles its own `react-direction` (item 28).
- **Biome `noProcessGlobal` auto-fix** can add `import process from "node:process"` to Next.js and client files and break `NEXT_PUBLIC_*` inlining (items 12, 31). Do not run `biome check --write` on whole files without reviewing the diff.
- **Validator coverage.** Phase 3 reported 0 errors and 100% coverage for the validator. Coverage for later strings must be re-checked after upstream merges.
- **Unsupported Accept-Language falls through unchanged** when `DEFAULT_LOCALE` is not set (item 51). This is upstream behaviour.
- **Upstream dependency advisories.** Next.js was bumped to 16.4.6 for published advisories (item 13). Keep it on a patched version when merging upstream.
- **Test timeouts under full load** in a few handleNewBooking and calendar-subscription tests (items 26, 52). They pass in isolation.
- **Unused or inactive pieces.** Some components were converted but are not rendered in the current seed data (item 17). `packages/coss-ui` keeps physical classes because the app does not use it (item 24).

Out-of-scope findings with suggested fixes are listed in `ai/OUT_OF_SCOPE.md`.
