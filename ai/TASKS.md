# Cal.diy — Farsi (fa) RTL version: task tracker

Branch: `fa-rtl` · Status legend: `[ ]` todo · `[x]` done · phase heading gets ✅ + date when complete.
Out-of-scope findings go to [OUT_OF_SCOPE.md](OUT_OF_SCOPE.md).

## Execution rules

**Model and effort per task.** Each task below is tagged `[model/effort]`. The main session (Opus) orchestrates, reviews every subagent result, and owns cross-cutting decisions.
- **Haiku · low/medium**: fast, bounded, high-volume work, such as translation chunks, mechanical class swaps in a single file, grep and coverage reports, or reading logs.
- **Sonnet · medium/high**: well-defined multi-step tasks that need stronger execution and checking, such as writing a script with tests, RTL refactors of a whole surface with screenshot checks, Docker bring-up and debugging, or e2e tests.
- **Opus (main session)**: planning, glossary and style decisions, PR review (`/code-review`), and merging results.
- Subagents launched with the Agent tool use `model: "haiku"` or `model: "sonnet"` and the tagged `effort`. They also follow the detached long-command rule below.

**Conventional commit per step.** Every checklist step ends with its own commit, using the message shown (`feat|fix|chore|test|docs|refactor(scope): …`, ending with the Co-Authored-By trailer). A step that changes nothing (a verification step) gets no commit.

**Tracking docs in `ai/` (repo root, committed to the fork).**
- `ai/TASKS.md`: this whole task list, with phases, steps, `[model/effort]` tags and commit messages. Tick `[x]` on each step as it finishes, and mark the phase heading `✅` (with the date) when every step in it is done. The tick goes in the same commit as the step. Steps with no commit are ticked in the next commit.
- `ai/OUT_OF_SCOPE.md`: every issue, task or bug found along the way that this work won't fix. It is a table: `# | Date | Phase/step | Area/file | Description | Severity | Suggested fix`. Examples: upstream bugs, missing translations in other locales (the 6 folders absent from `i18n.json`), the broken `prisma.seed` path in the root `package.json`, and the `cal-saml` vs `calendso` DB name mismatch. Subagents report these findings back, and the main session records them. They never fix them silently.
- Both files are created as the first step of the work (step 0.3).

**Long commands.** `docker compose build`, `yarn`, type-check and test runs go detached: `setsid nohup … > logs/<name>.log 2>&1 < /dev/null &`, or `docker compose exec -d` for commands inside containers. They are tracked through the log until the `exit N` line appears.

**Superpowers workflow.** That plugin is not installed here, so we follow its loop with built-in tools: plan → task list → test first where code is involved → verify → `/code-review` per phase.

---

## Phase 0: Fork and branch setup ✅ 2026-12-07
- [x] 0.1 `[Opus]` Get the user's fork URL and add it as remote `fork`. `origin` stays upstream. *(no commit)*
- [x] 0.2 `[Haiku/low]` Create branch `fa-rtl`. Each later phase uses a branch off it (each under 500 lines / 10 code files; translation JSON is excluded from the count). Add `logs/` to `.git/info/exclude`. *(no commit)*
- [x] 0.3 `[Haiku/low]` Create `ai/TASKS.md` (copied from this plan's phases) and `ai/OUT_OF_SCOPE.md` (empty table, plus the three findings already known from exploration).
  → `docs(ai): add task tracker and out-of-scope log`

## Phase 1: Bring up the Docker production stack
- [x] 1.1 `[Sonnet/medium]` `cp .env.example .env`. Generate `NEXTAUTH_SECRET` and `CALENDSO_ENCRYPTION_KEY`. Set `POSTGRES_USER/PASSWORD/DB`, `DATABASE_HOST=database:5432`, `DATABASE_URL`, `NEXT_PUBLIC_WEBAPP_URL=http://localhost:3000`, `NEXTAUTH_URL`, `CALCOM_TELEMETRY_DISABLED=1`, `NEXT_PUBLIC_LICENSE_CONSENT=agree`, and `REDIS_PORT=6380` (to avoid the bozorgrah clash). `cp .env.appStore.example .env.appStore`. *(no commit: .env is never committed)*
- [x] 1.2 `[Sonnet/high]` Check free RAM (the build needs about 6 GB), then run a detached `docker compose build calcom` writing to `logs/docker-build.log`, and fix any build errors. *(no commit unless a fix is needed: `fix(docker): …`)*
- [x] 1.3 `[Haiku/low]` `docker compose up -d database calcom` (skip `calcom-api` and `studio`), then watch the logs until Next reports it is ready. *(no commit)*
  - _Done 2026-12-07: the image is 7.48 GB. The build cache (about 20 GB, all from this build) was pruned because free disk hit 3.7 GB. The app redirects to `/auth/setup`. Reach it with `curl --noproxy '*'`, because the shell's `http_proxy` sends localhost through privoxy and returns 502._
- [x] 1.4 `[Sonnet/medium]` Run the setup wizard in the browser (claude-in-chrome), create an admin and an event type, make a test booking, and confirm Arabic flips `<html dir="rtl">` (baseline). *(no commit)*
- [x] 1.5 `[Haiku/low]` Optional: add mailhog on 1026/8026 through `docker-compose.override.yml` (local, not committed).
- [x] 1.6 `[Sonnet/medium]` Dev loop for Phases 2–5: expose the Docker Postgres on host port 5451 via the override file, `corepack enable && yarn` (detached), then `yarn dev` (detached), pointing at it. *(no commit)*
  - _Done 2026-12-07 with Node 22 (nvm) and dev on :3001 via `logs/dev.sh`. The dev loop uses a separate `calendso_dev` database (migrated and seeded with the test users), so the Docker instance's DB stays clean. Phase 2 verify: 61 tests pass, `yarn type-check:ci --force` passes._

## Phase 2: Register the `fa` locale (branch `feat/fa-locale`) ✅ 2026-12-07
- [x] 2.1 `[Haiku/low]` Add `"fa"` to `i18n.json` targets and create `packages/i18n/locales/fa/common.json` with the nav keys translated.
  → `feat(i18n): register fa (Persian) locale`
- [x] 2.2 `[Haiku/low]` Import `dayjs/locale/fa` in `packages/dayjs/locales.ts`.
  → `feat(dayjs): add Persian locale`
- [x] 2.3 `[Sonnet/medium]` Load Vazirmatn (`next/font/google`, arabic subset, `--font-fa`) in `apps/web/app/layout.tsx`. Under `html[lang="fa"]` in `apps/web/styles/globals.css`, set the font stack (Vazirmatn, then Inter) and a fallback for Cal Sans headings.
  → `feat(web): add Vazirmatn font for Persian locale`
- [x] 2.4 `[Sonnet/medium]` Test first: add `isRtlLocale(locale)` to `packages/lib/i18n.ts` (based on i18next `dir()`) with unit tests. Replace the `navigator.language` `isRTL()` in `apps/web/modules/calendars/weeklyview/components/verticalLines/index.tsx` with it.
  → `test(i18n): cover isRtlLocale helper` then `fix(calendars): detect RTL from app locale instead of navigator`
- **Verify** `[Sonnet/medium]`: choose فارسی in settings and confirm `lang="fa" dir="rtl"` and the Vazirmatn font. Run `TZ=UTC yarn vitest run packages/lib/i18n.test.ts` and a type-check (detached).

## Phase 3: Full Farsi translation (branch `feat/fa-translations`) ✅ 2026-12-07
- [x] 3.1 `[Sonnet/high]` Test first: `scripts/i18n/validate-locale.ts` checks key parity with `en`, `{{var}}` placeholders, `<0>…</0>`/`<1/>` Trans tags, `_one`/`_other` plurals, non-empty values, and valid JSON. It also prints a coverage report.
  → `test(i18n): add locale validator tests` then `feat(i18n): add locale validation script`
- [x] 3.2 `[Opus]` Write the glossary and style guide in `docs/fa-glossary.md`: formal "شما"; رویداد = event, رزرو = booking, دسترس‌پذیری = availability, نوع رویداد = event type, میزبان = host, شرکت‌کننده = attendee. Brand names, URLs and placeholders stay untouched.
  → `docs(i18n): add Persian glossary and style guide`
- [x] 3.3 `[Haiku/medium, parallel]` Split `en/common.json` into about 16 chunks of 300 keys. Each Haiku subagent translates one chunk against the glossary into `logs/fa-chunks/NN.json`, then Opus merges them. Commit in batches so the diff stays reviewable:
  → `feat(i18n): add Persian translations (part N/4)` ×4
  - _Done 2026-12-07 as one commit `feat(i18n): add full Persian translation`, because it is a single data file. Cross-chunk term fixes and the ZWNJ cleanup were applied at merge, with 0 token mismatches. Reviewer notes are in `logs/fa-chunks/review-notes.md`._
- [x] 3.4 `[Sonnet/medium]` Run the validator and fix every failure (re-run Haiku only on the failing keys).
  → `fix(i18n): correct Persian placeholders and plurals`
- [x] 3.5 `[Sonnet/high]` Quality pass on high-visibility keys: nav, booker, emails, auth, onboarding. Check them against the glossary and the rendered UI.
  → `fix(i18n): refine Persian wording for core flows`
- **Verify**: the validator reports 0 errors and 100% coverage.

## Phase 4: RTL layout, Farsi menu first (one branch and PR per surface) ✅ 2026-12-08
Pattern used on each surface: replace physical classes with logical ones (`ml/mr/pl/pr/left/right/text-left/border-l/rounded-l` → `ms/me/ps/pe/start/end/text-start/border-s/rounded-s`). Drop the `ltr:x rtl:y` pairs that become redundant. Mirror directional icons with `rtl:rotate-180` or `rtl:-scale-x-100`. Flip Radix `side`/`align` props using `isRtlLocale`. Keep emails, phone numbers and URLs as `dir="ltr"`.
How the work is split per surface:
- `[Haiku/low]` Grep report listing the physical-class hits on the surface.
- `[Sonnet/high]` Refactor, then compare LTR and RTL screenshots (claude-in-chrome) and run the `web-design-guidelines` audit.
- `[Opus]` `/code-review` before merging.

- [x] 4.1 Shell and Farsi menu: `SideBar`, `Shell`, `TopNav`, `NavigationItem` (tooltip side), `Navigation`, mobile nav, `useMobileMoreItems`, `user-dropdown/`, `Kbar`.
  → `fix(shell): mirror sidebar and navigation for RTL locales`
  - _Done 2026-12-07 (`664593c951`, `d30cd5ee99`, merged). Type-check, the 8 shell tests and the validator pass; `/code-review` found no issues. Screenshots are in `logs/screens/4.1/`._
- [x] 4.2 Booker: `packages/features/bookings/Booker/**` (month arrows, slots, form, phone input).
  → `fix(booker): support RTL layout`
  - _Done 2026-12-07 in 5 commits, merged. 285 tests pass, type-check passes, `/code-review` found 2 issues: a month label using the browser timezone (fixed, with regression tests) and the duration scroller (verified correct, comment added). Screenshots are in `logs/screens/4.2/`._
- [x] 4.3 One commit and PR per surface: ✅ 2026-12-08
  - [x] `fix(event-types): support RTL layout`: _done 2026-12-08 in 4 branches, merged. Logical spacing, borders, corners and insets across the list, editor shell, setup, locations, advanced, availability, limits and recurring tabs; the requires-confirmation input addon and form-builder clear button mirror; `SettingsToggle` default indent is now `lg:ms-14` with all `lg:ms-0` callers; the CalVideo tooltip uses `inline-end`; two hard-coded strings go through `t()` (`select_placeholder`, `recurring_events_experimental_warning`). Checked in en and fa, screenshots in `logs/screens/4.3-event-types/`. Full suite green apart from the known flaky #26._
  - [x] `fix(bookings): support RTL layout`: _done 2026-12-08 in 2 branches, merged. Bookings list (list item, actions dropdown, details sheet, calendar container, scrollable gradients) and the booking form and success pages (success card, decoy card, dry-run view, form modal, skeleton, "show more" arrow flips). The success grid uses `text-start` in place of `text-left rtl:text-right`. Checked in en and fa including the public booking page (`dir=rtl` via Accept-Language), screenshots in `logs/screens/4.3-bookings/`. Full suite green apart from the known flaky #26; booking tests that timed out under load pass on their own._
  - [x] `fix(availability): support RTL layout`: _done 2026-12-08. Logical classes in the override dialog, schedule and `EditableHeading`. Narrow weekday headers in RTL `DatePicker`s (Persian «چهارشنبه» used to overflow, and `tracking-widest` broke letter joining). App-wide Radix and Base UI `DirectionProvider` (approved dependency `@radix-ui/react-direction@1.0.1`). Full suite green apart from the known flaky #26. `/code-review` found 1 nit (React key), fixed._
  - [x] `fix(settings): support RTL layout`: _done 2026-12-08 in 3 branches, merged. Mobile sidebar slides from the start edge (`start-0` plus `rtl:translate-x-full`), logical spacing in my-account, security, out-of-office, OAuth and admin, chevron and back arrows flip, hard-coded strings go through `t()` (new `layout_preview` and the missing `dates` key). Checked in en and fa at 1400px and 390px, screenshots in `logs/screens/4.3-settings/`. Full suite green apart from the known flaky #26._
- [x] 4.4 `packages/ui/components/**`: also make `Tooltip` take logical `side` values (inline-start/inline-end, `ms-2`/`me-2`) and remove the 3 hand-written `isRtlLocale` side flips in SideBar, NavigationItem and Kbar; add `iconClassName` to `Button` (or auto-flip arrow/chevron icons in RTL). Also remove every `rtl:space-x-reverse`: Tailwind v4 `space-x` already follows direction, so the reverse breaks spacing (first seen in `ButtonGroup.tsx:25` and its `combined` branch, which needs `rounded-s/e` and `-ms-px`). Then drop the Header `rtl:ml-1`/`rtl:mr-1` workarounds. Original scope:: dialog, dropdown, sheet side, toast, data-table, switch, pagination.
  → `fix(ui): use logical properties in shared components`
  - _Done 2026-12-07, moved ahead of 4.3 because the shared fixes affect every surface. 11 commits, merged. The double flip was measured in a browser: in fa, dialog buttons had a 0px gap before and 8px after, with en unchanged. Added logical `Tooltip` sides, automatic mirroring of directional `Button` icons, and Radix `dir` on Dropdown, ToggleGroup and RadioGroup. 363 tests pass, type-check passes on the final commit, `/code-review` found no issues. Commit `e1bc473d58` touches 13 files, all identical one-token removals._
- [x] 4.5 Weekly calendar view. _Done 2026-12-08, merged. Logical classes in the gutter, day headers, hour labels, current-time label and events; the event offset uses `insetInlineStart`; the spinner centre is correct in RTL; the event tooltip side flips in RTL. Checked in en and fa on the booker week view and the troubleshooter, screenshots in `logs/screens/4.5-weekly/`. Full suite green apart from the known flaky #26._
  → `fix(calendars): support RTL in weekly view`
- [x] 4.6 `[Sonnet/medium]` **One calendar and one digit system for fa.** `Intl` defaults `fa` to the Jalali calendar with Persian digits, but dayjs and the picker are Gregorian with Latin digits, so the booker form and success page show «۱۷ آذر ۱۴۰۵» next to a «دسامبر 2026» picker. Until Phase 6, render fa as Gregorian everywhere (`calendar: "gregory"` exists on `formatDateTime`; check `Booker/utils/dates.tsx` FromTime/FromToTime, `formatToLocalizedDate`, `AvailableTimeSlots.tsx:219`, `WeekPicker.tsx:29-36` and `SlotSelectionModalHeader.tsx:82`), and use one digit system across picker, slots and text. Also fix the duration label spacing («30دقیقه» should be «30 دقیقه», and the event-types «60m» badge in `EventTypeDescription.tsx:72,79`). Test first.
  → `feat(i18n): render Persian digits for fa locale`
- [x] 4.7 `[Sonnet/medium]` Add a `fa` case to `apps/web/playwright/locale.e2e.ts` (`html[dir=rtl][lang=fa]` and Farsi sidebar labels). _Done 2026-12-08, merged. Logged-out (Accept-Language fa) and logged-in (fa user) cases check `lang=fa dir=rtl`, the Persian heading, and the sidebar labels for event types, bookings and availability. 6 of 6 pass for fa/ar/de against the dev server and calendso_dev, using an uncommitted override config (#49)._
  → `test(e2e): cover Persian RTL locale`
- **Verify** each PR: detached `yarn type-check:ci --force`, `yarn biome check --write` on the changed files, relevant unit and e2e tests, and no LTR regression in the English screenshots.

## Phase 5: Production image with fa and RTL
- [x] 5.1 `[Sonnet/medium]` Optional `DEFAULT_LOCALE=fa` env fallback in `getLocale.ts` for a Farsi-first deployment (test first). _Done 2026-12-08, merged. `DEFAULT_LOCALE` is checked against supported locales and used only when Accept-Language is missing or unsupported; saved user locale and supported Accept-Language still win; unset means unchanged behaviour. Documented in `.env.example`, added to turbo `globalEnv`. 7 getLocale tests (TDD). Full suite green apart from #26 and load timeouts that pass in isolation._
  → `feat(auth): allow configurable default locale`
- [x] 5.2 `[Sonnet/high]` Detached `docker compose build calcom`, then `up -d`.
- [x] 5.3 `[Sonnet/medium]` Container smoke test: log in as a fa user, check the RTL menu, make an anonymous booking with `Accept-Language: fa`, and confirm the email is in Farsi.
- [x] 5.4 `[Haiku/low]` Write `docs/fa-rtl.md` (setup and maintenance), then tag `fa-rtl-v1`.
  → `docs: add Persian RTL deployment guide`

## Phase 5b: fa/RTL backlog fixes before Phase 6 (one branch per step off `fa-rtl`) ✅ 2026-12-09
Source: `ai/OUT_OF_SCOPE.md` rows verified on 2026-12-08. Out of this phase: 1–13, 17, 19, 24, 26, 27, 30–32, 39, 41, 46, 49, 52 (upstream, process, by design or unused).
- [x] 5b.1 `[Sonnet/medium]` Bidi isolation for user-supplied titles and slugs (53). `fix(ui): isolate user-supplied titles in RTL lists`
- [x] 5b.2 `[Sonnet/high]` Email layout `dir`/`lang` from recipient locale, `renderEmail` keeps attributes (56a). `feat(emails): render RTL direction from recipient locale`
- [x] 5b.3 `[Haiku/medium]` Pass recipient locale to email layouts, batches of 10 files max (56b). `feat(emails): pass recipient locale to email layout`
- [x] 5b.3b `[Haiku/medium]` Remaining email templates take their locale from the fixed `t` (`t.lng`), batches of 10 max (56c). `feat(emails): derive email locale from translator`
- [x] 5b.4 `[Sonnet/high]` One shared locale-aware `getFormattedDate()` on `BaseEmail` (55a). `fix(emails): format subject dates with recipient locale`
- [x] 5b.5 `[Haiku/medium]` Event title instead of slug in 9 subjects (55b). `fix(emails): use event title in subjects`
- [x] 5b.6 `[Haiku/low]` Translate `[Action Required]`, feedback and digest subjects (54). `fix(emails): translate remaining subject strings`
- [x] 5b.7 `[Haiku/low]` Hard-coded UI strings (14, 15, 18, 40). `fix(i18n): translate remaining hard-coded UI strings`
- [x] 5b.8 `[Haiku/low]` Small cleanups (16, 33, 50, 51). `fix: tidy RTL classes and locale fallback`
- [x] 5b.9 `[Sonnet/medium]` Localized dates and digits (37, 42, 44, 45). `fix(i18n): localize remaining dates and digits`
- [x] 5b.10 `[Haiku/medium]` Weekly view RTL edges (47, 48). `fix(calendars): correct weekly view RTL edges`
- [x] 5b.11 `[Sonnet/medium]` Editor block-type labels (36). `fix(ui): translate editor block type labels`
- [x] 5b.12 `[Sonnet/high]` TextField addon direction (22). `fix(ui): let field addons follow text direction`
- [x] 5b.13 `[Sonnet/medium]` Direction for Radix slider and Pages Router (28, 29). `fix(ui): apply text direction to Pages Router and slider`
- [x] 5b.14 `[Haiku/medium]` Logical classes in `packages/ui/components`, batches (23). `refactor(ui): use logical spacing classes (batch N)`
- [x] 5b.15 `[Sonnet/high]` Runtime checks (35, 38, 20) and leftover fixes: OOO date-range picker (58), weekly hour labels (59), uploader title (61), remaining unit/currency addons + "bookings" (62), "Per day" select (63). One commit per fix group, ≤10 code files each.
- [x] 5b.15b `[Sonnet/high]` Fix `/code-review` findings: hook order in `LimitedChipsContainer`, double-escaped email subjects, cross-midnight subject range, `FileUploader` border side, email `<title>` consistency, leftover "Pick a date" and no-slots subject. `fix: address phase 5b review findings`
- [x] 5b.16 `[Sonnet/high]` Rebuild image, recreate `calcom`, repeat smoke test incl. email `dir` and subjects. *(no commit)*
- [x] 5b.17 `[Opus]` `/code-review`, update OUT_OF_SCOPE statuses and `docs/fa-rtl.md`, close phase, tag `fa-rtl-v1.1`. `docs(ai): close phase 5b`

## Phase 6: Jalali calendar for fa (one branch per step off `fa-rtl`) ✅ 2026-12-09
Decisions 2026-12-09: `jalaliday@2.3.0` (no dayjs bump), react-day-picker v9 upgrade, fa always Jalali (no schema change). One switch `getCalendarSystem(locale)` stays `"gregory"` until 6.5.
- [x] 6.1 `[Sonnet/high]` Add `jalaliday`, calendar-aware helpers in `packages/lib/jalali.ts`, `getCalendarSystem`, fix `weekdayToWeekIndex` range bug. _Done 2026-12-09. `jalaliday@2.3.0` was not added: it puts the leap year at 1404 instead of 1403 (every date from 2025-03-20 to 2026-03-20 is a day off versus ICU) and its global `clone` override drops the timezone of tz-aware dayjs. The helpers use ICU's 33-year arithmetic instead, no dependency, checked day by day against `Intl` (`-u-ca-persian`) for 200 years. `weekdayToWeekIndex` also returned -1 for unknown names, now 0._ `feat(i18n): add Jalali calendar helpers`
- [x] 6.2 `[Sonnet/high]` Booker month grid follows the calendar system. _Done 2026-12-09. `DatePicker` takes the system from `getCalendarSystem(i18n.language)` and builds padding, day count, next-month days, navigation and the previous-button limit from the Jalali helpers; `getAvailableDatesInMonth` has a `system` param (default gregory); `formatDateTime` gained a `year` option; the month title uses the middle day of the calendar month. Persian cases are tested by mocking `getCalendarSystem`. Not yet verified: the Booker wrapper still keeps the month as Gregorian `YYYY-MM`, which step 6.3 must fix._ `feat(booker): draw month grid in the locale calendar`
- [x] 6.3 `[Sonnet/high]` Booker month state and slot fetch range per calendar month. _Done 2026-12-09. The store carries `calendarSystem` (set once from the locale by `BookerStoreProvider`); in persian mode `month` is the Gregorian `YYYY-MM-DD` of the Jalali month's first day (`formatMonthParam`), gregory stays `YYYY-MM`. `setSelectedDate`/`addToSelectedDate`, the web and embed date pickers, `useMoveToNextMonthOnNoAvailability`, `useTimesForSchedule` (range, prefetch) and `isMonthViewPrefetchEnabled` use the calendar helpers. Consumers still read `month` via `dayjs(month)`, so old `YYYY-MM` links keep working. Side effect: gregory month switching now also notices a same-month-number jump across years._ `feat(booker): fetch slots for the selected calendar month`
- [x] 6.4 `[Sonnet/high]` react-day-picker v9 (Persian mode) for admin pickers. _Done 2026-12-09, `react-day-picker@9.14.0`. `Calendar` is ported to the v9 `classNames`, a `MonthCaption` that formats month and year through `formatDateTime`, and a `Chevron` that mirrors in RTL; it renders `react-day-picker/persian` when `getCalendarSystem` is persian and passes `dir` from the locale. v9 dropped `fromDate`/`toDate` and does not control `selected` unless `onSelect` is set, so `Calendar` takes `minDate`/`maxDate` (navigation limit plus disabled matchers) and the two callers pass a no-op `onSelect`. The OOO e2e selectors were updated for the v9 DOM and not run. New transitive deps: `date-fns-jalali`, `date-fns@4` (nested), `@date-fns/tz`, `@tabby_ai/hijri-converter`._ `feat(ui): upgrade react-day-picker to v9`
- [x] 6.5 `[Sonnet/high]` Flip fa to Jalali (`fa-u-ca-persian`), drop `calendar: "gregory"` pins, update fa tests. _Done 2026-12-09, 2 commits. `getCalendarSystem` returns `"persian"` for fa and `resolveIntlLocale` maps fa to `fa-u-ca-persian`; fa tests now expect «آذر» and «۱۴۰۵», the mocked-system tests in `DatePicker`/`Calendar` use the real switch, and a new Booker-level test checks Azar 1405 from the locale alone. Two Gregorian pins stay on purpose: `Header.tsx` (its day and year are still dayjs-formatted, so dropping the pin would print a Jalali month beside a Gregorian day; step 6.6 takes it) and the `DatePicker.tsx` pin for Gregorian-system locales (keeps `th`/`ar-SA` off their default calendars). The `calendar` option of `formatDateTime` stays. Visual check not done: nothing is listening on :3001._ `feat(i18n): display Jalali dates for fa locale`
- [x] 6.6 `[Haiku/medium]` Remaining dayjs-formatted dates through Intl, 2 batches. `fix(i18n): format remaining dates with the locale calendar` _Done 2026-12-09, 2 commits. New `formatInLocaleCalendar` (packages/lib/calendarDateFormat.ts) keeps the dayjs output for gregorian locales and routes persian through Intl; day numbers use `calendarDayOfMonth`, same-month checks `isSameCalendarMonth`. `Header.tsx` no longer pins `calendar: "gregory"`; only the conditional pin in `DatePicker.tsx` remains._
- [x] 6.7 `[Sonnet/medium]` Email body dates (`WhenInfo`, `getFormattedRecipientTime`). `fix(emails): show Jalali dates in fa email body` _Done 2026-12-09, WhenInfo and getFormattedRecipientTime render Jalali date parts for fa via Intl; gregory output unchanged._
- [x] 6.8 `[Sonnet/high]` Rebuild image, smoke test across a Jalali month boundary. *(no commit)* _Done 2026-12-09: booker «آذر ۱۴۰۵», navigation Azar→Dey→Bahman, slots and bookings on 30 Azar and 1 Dey, Jalali dates in emails with `dir=rtl`, admin pickers Jalali, en unchanged._
- [x] 6.8b `[Sonnet/medium]` Smoke-test fix: booking success page full Jalali date order. `fix(i18n): natural order for Jalali dates on the success page` _Done 2026-12-09._
- [x] 6.9 `[Opus]` `/code-review`, docs, close phase, tag `fa-rtl-v1.2`, push. `docs(ai): close phase 6` _Done 2026-12-09. Review findings 1–4 and 6 fixed in 6.9b; finding 5 logged as OUT_OF_SCOPE item 69._
- [x] 6.9b `[Sonnet/high]` Fix /code-review findings (Jalali fallback month, next-month check, th caption calendar, single calendar source, range joiner). `fix: address phase 6 review findings` _Done 2026-12-09._

---

## Phase 7 — Persian defaults and remaining RTL work ✅ 2026-12-12

- [x] 7.1 Use Graphify to trace locale selection, display formatting, booking state and recipient languages. The scoped graph covers 1,491 nodes.
- [x] 7.2 Add English and Persian UI keys. Strict validation covers 4,792 of 4,792 values. The 19 identical strings are brand and platform names, acronyms, URL or email examples, and the duplicate-event slug pattern.
- [x] 7.3 Resolve saved and browser preferences before the configured fallback. Default to Persian when unset or invalid.
- [x] 7.4 Apply Saturday on new Persian accounts and preserve existing preferences. Check admin setup, signup, OAuth and invitation behavior.
- [x] 7.5 Translate admin actions and account messages. Mirror authentication, onboarding and app controls.
- [x] 7.6 Localize dates, times and counts. Keep selected dates visible across Jalali month and locale changes. Align grid cells and events with the calendar timezone.
- [x] 7.7 Use recipient languages for booking emails and the instance fallback for feedback. Verify Persian text, dates and RTL markup with Mailpit.
- [x] 7.8 Check signup, rescheduling, cancellation and rebooking on isolated PostgreSQL. Verify the saved week start after login and booking changes.
- [x] 7.9 Fix cropped duration options. Confirm all choices fit at 390 and 1280 px on the rebuilt local image.

Phase 7 verification used a local Docker image rebuilt from the existing dependency image, a separate PostgreSQL database and Mailpit. The live deployment was unchanged. All nine type-check tasks and 307 unit tests passed, with one existing TODO. Eleven focused repository browser tests and two additional smoke scenarios passed. Biome lint passed. The wider Biome check reported 27 import-order and 10 formatting findings, all in file/category combinations already present at the start of this phase.

## Critical files
`i18n.json` · `packages/i18n/locales/fa/common.json` (new) · `packages/lib/i18n.ts` · `packages/dayjs/locales.ts` · `apps/web/app/layout.tsx` · `apps/web/styles/globals.css` · `apps/web/modules/shell/**` · `packages/features/bookings/Booker/**` · `packages/ui/components/**` · `packages/lib/dateTimeFormatter.ts` · `apps/web/playwright/locale.e2e.ts` · `scripts/i18n/validate-locale.ts` (new) · `.env`, `docker-compose.override.yml` (local, not committed)

## Verification summary
- Phase 1: the app runs from the Docker image at :3000 and a booking works end to end.
- After every step: `ai/TASKS.md` is ticked, and any new out-of-scope finding is logged in `ai/OUT_OF_SCOPE.md`.
- Every code step: its own conventional commit; type-check, Biome and tests with `TZ=UTC`; `/code-review` per PR.
- Phase 3: the validator reports 0 errors and 100% coverage.
- Phase 4: the fa Playwright test passes; LTR/RTL screenshot pairs for every surface.
- Phase 5: a smoke test against the rebuilt Docker image.

## Phase 8 — URL-based fa/en localization (branch feat/url-locale-routing)
- [x] 8.1 Proxy prefix handling, 5-level `resolveLocale`, cookie read server-side, reserved `fa`/`en` usernames.
- [x] 8.2 Signup, setup and OAuth store `User.locale`.
- [x] 8.3 Bilingual landing page and language switcher on auth and booking pages.
- [x] 8.4 Deployed `calcom` only; verified lang/dir, cookie persistence, switcher, signup DB locale and Mailpit email language. Screenshots in `docs/screenshots/url-locale`.
- [ ] 8.5 Not done: Mailpit-link flows for reset/verify through the browser, booking-page switcher visual check, attendee `"en"` default in `CalendarEventBuilder`/`createNewSeat`, full unit suite, Playwright specs committed.
