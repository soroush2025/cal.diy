# Cal.diy — URL-based Persian and English localization

Continue development on the existing Cal.diy fork and its deployed test environment.

## Repository and deployment

- Repository: /home/soroush/00-VP-Projects/cal.diy
- Branch: fa-rtl...fork/fa-rtl
- Last deployed commit: 0054a317dfa70db99227f76e306f9fffa0e1d893
- Application: https://r.mrsoroush.pro
- Mailpit: https://mailtest.mrsoroush.pro
- VPS IP: 103.216.60.135
- Compose project: caldiy
- Web service: calcom
- Web container: caldiy-calcom-1
- PostgreSQL container: database
- Persistent volume: caldiy_database-data
- Reverse proxy: medusa-public-caddy

The workspace shell is already on the VPS with local Docker access.
Do not assume SSH is required.

Read AGENTS.md, docs/fa-rtl.md, ai/TASKS.md and the previous deployment
audit under /root/caldiy/audit-20261212/ before implementation.

Use Graphify to understand the existing localization architecture.

## Primary objective

Implement URL-based bilingual localization so visitors can directly
open Persian or English pages without signing in, changing their
browser language, or configuring an account preference.

Persian and English must be independently accessible through dedicated
URLs, including public landing, registration, login and booking flows.

## 1. Required URL structure

Implement the following routes:

| Page | Persian | English |
|------|---------|---------|
| Landing | /fa | /en |
| Login | /fa/auth/login | /en/auth/login |
| Signup | /fa/signup | /en/signup |
| Setup | /fa/auth/setup | /en/auth/setup |
| Forgot password | /fa/auth/forgot-password | /en/auth/forgot-password |
| Email verification | /fa/auth/verify-email | /en/auth/verify-email |
| Public profile | /fa/{username} | /en/{username} |
| Booking | /fa/{username}/{event} | /en/{username}/{event} |

The following links must work directly:

https://r.mrsoroush.pro/fa
https://r.mrsoroush.pro/fa/signup
https://r.mrsoroush.pro/fa/auth/login

https://r.mrsoroush.pro/en
https://r.mrsoroush.pro/en/signup
https://r.mrsoroush.pro/en/auth/login

Preserve existing unprefixed URLs and external booking links.

Inspect the existing routing architecture before deciding whether
to use Next.js proxy rewrites, dynamic route segments, or another
compatible approach.

Avoid duplicating page implementations.

Check for conflicts with existing usernames, event slugs, API routes,
OAuth callbacks, embeds, static assets and Next.js internal routes.

## 2. Bilingual public landing page

Create a clean, modern, responsive landing page for signed-out visitors.

Include:

- Cal.diy branding.
- Persian and English language switcher.
- Hero section with a clear scheduling value proposition.
- Create account button.
- Sign in button.
- Short feature overview.
- Explanation of how booking works.
- Responsive mobile navigation.
- Simple footer.

Use the existing design system and application components.

The Persian page should use natural, professional Persian copy,
Vazirmatn typography, RTL layout and appropriate directional icons.

Suggested Persian hero:

برنامه‌ریزی جلسات، ساده‌تر از همیشه

زمان‌های آزاد خود را مشخص کنید، لینک رزروتان را به اشتراک
بگذارید و مدیریت جلسات را به ما بسپارید.

Primary CTA: ثبت‌نام رایگان
Secondary CTA: ورود به حساب کاربری

The English landing page should provide equivalent content and LTR layout.

Do not redirect signed-out visitors from the landing page immediately
to login.

Preserve the appropriate existing dashboard behavior for authenticated
users visiting the root URL.

## 3. Locale resolution and persistence

Implement a consistent locale resolution policy.

Priority:

1. Explicit supported URL locale (/fa or /en).
2. Saved authenticated user preference.
3. Existing validated locale preference cookie.
4. Supported browser Accept-Language preference.
5. Existing DEFAULT_LOCALE fallback (currently Persian).

An explicit URL locale must work regardless of authentication state,
browser language or conflicting cookies.

For example:

- /fa/auth/login must render Persian even in an English browser.
- /en/signup must render English even in a Persian browser.
- /fa must work in an incognito session.
- Refreshing or navigating must preserve the selected language.

Reuse the existing locale mechanism, including calNewLocale where
appropriate. Avoid introducing competing locale storage mechanisms.

An explicit language selection should persist for subsequent
unprefixed navigation.

Do not silently overwrite an authenticated user's database preference
simply because they opened a shared localized link. Persist an account
preference when the user explicitly selects a language in the UI.

## 4. Language switcher

Add an accessible language switcher to:

- Landing page.
- Login.
- Signup.
- Forgot password.
- Setup.
- Public booking pages.

Display:

فارسی | English

Switching languages should:

- Preserve the current logical page.
- Preserve safe query parameters and booking context.
- Update the URL.
- Update the document language and direction.
- Update the preference cookie.
- Avoid losing unrelated navigation state.
- Avoid redirect loops and hydration mismatches.

Example:

/en/signup → /fa/signup
/fa/auth/login → /en/auth/login
/en/example/30min → /fa/example/30min

Preserve callback URLs, invitation tokens and verification parameters
without introducing open redirects.

## 5. Fix signup language persistence

A previous live deployment audit confirmed that newly registered users
have a null database locale, even though their week start is initialized
correctly.

This causes English users to sometimes receive Persian emails.

Fix the complete signup flow so the resolved registration language
is saved in User.locale.

Expected behavior:

| Registration URL | Saved locale | Default week start |
|------------------|--------------|--------------------|
| /fa/signup | fa | Saturday |
| /en/signup | en | Sunday |

Inspect both self-hosted and relevant shared signup handlers.

Ensure that:

- Signup stores the correct locale.
- Onboarding preserves it.
- Session and authentication tokens reflect it.
- Login from a browser using another language preserves the saved preference.
- Explicit account language changes persist correctly.
- Existing user preferences are not overwritten.
- Invitation and existing-account flows remain compatible.

Do not introduce a database schema change if the existing locale field
is sufficient.

Do not bulk-update existing users with null locales without approval.

## 6. Fix signed-out language cookie handling

The previous audit confirmed that signed-out requests currently ignore
the calNewLocale cookie when the browser requests a different language.

Fix this across:

- Server-side locale resolution.
- App Router.
- Pages Router where applicable.
- Client-side navigation.
- Public booking pages.
- Authentication pages.
- Relevant API request locale resolution.

Validate cookies against supported locales.

Ensure consistent server-rendered and hydrated output.

Avoid caching one visitor's selected locale into another visitor's page.

## 7. Persian RTL and English LTR requirements

Persian pages must render:

<html lang="fa" dir="rtl">

English pages must render:

<html lang="en" dir="ltr">

Verify:

- Navigation alignment.
- Forms and labels.
- Input alignment.
- Password visibility controls.
- Validation errors.
- Dropdowns and popovers.
- Directional arrows and icons.
- Responsive mobile layouts.
- Persian typography and numerals.
- Existing Jalali calendar functionality.
- English Gregorian calendar functionality.

Keep email addresses, URLs and technical identifiers readable in RTL.

Avoid visible English flashes on Persian page loads.

## 8. Email localization

Ensure email language follows the correct saved or resolved locale:

- Registration verification.
- Password reset.
- Welcome emails.
- Booking confirmations.
- Organizer notifications.
- Attendee notifications.
- Cancellation and rescheduling.

Organizer and attendee email languages must follow their respective
preferences where available.

Ensure localized email links return users to the appropriate language
without breaking existing secure token validation.

Use the existing Mailpit test environment.

Do not enable external production SMTP.

## 9. Translation quality

Use existing English and Persian translation files:

packages/i18n/locales/en/common.json
packages/i18n/locales/fa/common.json

Add translations for all new UI strings.

Review the 19 identical-value warnings from the previous audit.
Preserve legitimate product names, URLs and technical placeholders.

Fix hard-coded English text in the affected setup, authentication and
registration flows.

Use professional, natural Persian wording.

## 10. Supervisor-driven multi-agent execution

Keep the current model and reasoning effort as primary supervisor.

Delegate independent implementation, exploration, testing, debugging
and review to actual GPT-6 Luna subagents.

Select reasoning effort dynamically:

- Low: inventory and straightforward checks.
- Medium: translations and bounded tests.
- High: UI implementation, signup persistence and routing.
- Xhigh: architecture review, complex debugging and regression analysis.

Organize execution into parallel waves:

Wave 1 — Architecture and discovery
- Routing and locale resolution.
- Authentication, signup and database persistence.
- Landing page and existing UI components.

Wave 2 — Parallel implementation
- URL localization and cookie handling.
- Landing page and language switcher.
- Signup persistence and email localization.

Wave 3 — Integration
- Supervisor reviews and integrates all changes.
- Resolve file ownership conflicts.
- Verify API, authentication and booking compatibility.

Wave 4 — Independent testing
- Persian browser QA.
- English browser QA.
- Authentication, email and regression QA.

Wave 5 — Deployment and independent verification.

Give agents isolated file ownership and explicit acceptance criteria.
Do not allow concurrent writes to shared files.

The supervisor must independently review every implementation,
integrate changes and verify the complete solution.

## 11. Testing requirements

Use targeted Vitest and Playwright tests.

Test at minimum:

- Direct Persian URLs with English browser settings.
- Direct English URLs with Persian browser settings.
- Incognito sessions.
- Conflicting URL, cookie and authenticated preferences.
- Language switching and browser refresh.
- Back and forward navigation.
- Signup and saved database locale.
- Login after registration.
- Password reset through actual Mailpit links.
- Email verification through actual Mailpit links.
- Public booking and booking confirmation.
- Jalali and Gregorian calendars.
- Existing unprefixed URLs.
- OAuth and authentication callback compatibility.
- Mobile and desktop layouts.

Check rendered text, HTML lang/dir attributes, browser console errors,
hydration warnings, redirect loops and horizontal overflow.

Capture desktop and mobile screenshots of both languages.

Use controlled test accounts only. Do not send real customer emails
or modify existing customer bookings.

## 12. Repository and deployment safeguards

Follow AGENTS.md.

You are authorized to implement the necessary changes across the
existing web, features, lib and i18n packages and rebuild the Cal.diy
web application.

- Stay on the fa-rtl branch.
- Preserve uncommitted changes.
- Do not modify generated files directly.
- Avoid new dependencies unless explicitly approved.
- Do not change the Prisma schema without approval.
- Keep changes split into small, reviewable commits.
- Use conventional commit messages.
- Run relevant type checks, Biome and tests.
- Do not force push or merge into the main branch.

Before deployment:

- Create a fresh root-only PostgreSQL backup.
- Tag the running web image for rollback.
- Back up deployment configuration.
- Verify available disk space.

Deploy only the Cal.diy web service.

Do not:

- Run docker compose down.
- Remove volumes.
- Restart PostgreSQL.
- Recreate unrelated containers.
- Change sing-box, Caddy, DNS or firewall configuration unless a
  demonstrated requirement is identified and approved.
- Expose credentials, tokens or secrets.
- Disable email verification or administrator 2FA protections.

Preserve https://r.mrsoroush.pro and
https://mailtest.mrsoroush.pro.

## 13. Definition of done

The task is complete when:

- /fa displays a Persian RTL landing page without authentication.
- /en displays an English LTR landing page without authentication.
- Direct localized login and signup URLs work.
- Language selection survives navigation and refresh.
- Signed-out visitors retain their explicit language preference.
- Newly registered accounts store the correct database locale.
- English users receive English emails.
- Persian users receive Persian emails.
- Existing booking URLs remain functional.
- Both booking calendars continue working.
- Relevant automated tests pass.
- The deployed web container is healthy.
- Unrelated VPS services remain operational.

Provide a final report containing:

1. Implemented functionality.
2. Direct Persian and English URLs.
3. Architecture decisions.
4. Changed files and commits.
5. Test results.
6. Desktop and mobile screenshots.
7. Deployment and rollback information.
8. Remaining issues and recommended improvements.

Start with repository inspection and Graphify analysis.
Present a decision-complete implementation plan before execution.
