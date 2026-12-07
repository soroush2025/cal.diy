# Out-of-scope findings

Issues, bugs and tasks found during the fa/RTL work that this work will not fix.
Add a row whenever one is found; do not fix silently.

| # | Date | Phase/step | Area/file | Description | Severity | Suggested fix |
|---|------|-----------|-----------|-------------|----------|---------------|
| 1 | 2026-12-07 | Exploration | `i18n.json` | Six locale folders exist on disk but are not in `targets`: hr, iw, lv, sk, ta, th, so they can't be selected in the UI. | Low | Add them to `targets` (`iw` duplicates `he`, so remove it instead). |
| 2 | 2026-12-07 | Exploration | root `package.json` (`prisma.seed`) | Points to `./packages/prisma/seed.ts`, which doesn't exist (the real seed is `scripts/seed.ts` through the `seed-basic` script). | Low | Point it at the real seed or remove the field. |
| 3 | 2026-12-07 | Exploration | `packages/prisma/docker-compose.yml` vs `.env.example` | The dev compose creates database `cal-saml`, but `DATABASE_URL` uses `calendso`. | Low | Align the database names or document the difference. |
| 4 | 2026-12-07 | Exploration | README / repo root | The README says to run `nvm use`, but there is no `.nvmrc`. The Dockerfile uses Node 22. | Low | Add `.nvmrc` with `22`. |
| 5 | 2026-12-07 | 1.1 | `docker-compose.yml` (`database` service) | The DB user, password and name are hard-coded (`magical_password`) and ignore `.env`, while `calcom` builds `DATABASE_URL` from `.env`, so a custom password breaks auth. Worked around locally with a git-ignored `docker-compose.override.yml`. | Medium | Use `${POSTGRES_PASSWORD:-magical_password}` (same for user and DB). |
| 6 | 2026-12-07 | 1.1 | `docker-compose.yml` (`calcom` build args) | `DATABASE_DIRECT_URL` is set to `${DATABASE_URL}`, so a separate direct/pooler URL in `.env` is never used at build time. | Low | Use `${DATABASE_DIRECT_URL:-${DATABASE_URL}}`. |
| 7 | 2026-12-07 | 1.1 | `.env.example` | Lacks `POSTGRES_USER/PASSWORD/DB`, `DATABASE_HOST` and `NEXT_PUBLIC_LICENSE_CONSENT`, which the compose stack needs. | Low | Add them to the example with comments. |
| 8 | 2026-12-07 | 1.2 | Local env (`~/.docker/config.json`) | Docker's client proxy config puts `deb.debian.org` in `noProxy`, so `apt-get` in the Dockerfile runner stage can't connect. Worked around with `--build-arg no_proxy=localhost,127.0.0.1 --build-arg NO_PROXY=…` for this build only; the global config is unchanged. | Info | Document this in `docs/fa-rtl.md` (Phase 5.4). |
| 9 | 2026-12-07 | 3.3 | `packages/i18n/locales/en/common.json` | Typos in the English source: `dont_see_email` reads "Don't seen an email?", and `learn_how_to_get_your_terminator` should say "termination". | Low | Fix the English strings upstream. |
| 10 | 2026-12-07 | 3.3 | `en/common.json` (`proceeding_agreement` + `terms`) | One sentence is split across two keys, which forces a word order that doesn't work in other languages. | Low | Use a single key with `<0>Terms</0>` Trans tags. |
| 11 | 2026-12-07 | 3.1 | `packages/i18n` | The package has no `tsconfig.json` of its own. | Info | Add one if per-package type-checking is wanted. |
| 12 | 2026-12-07 | 3.4 | `biome.json` (`noProcessGlobal`) | `biome check --write` adds `import process from "node:process"` to Next.js files such as `app/layout.tsx`. That can break `process.env.*` build-time inlining in client bundles. | Medium | Turn `noProcessGlobal` off for `apps/web/**` and other Next.js code. |
| 13 | 2026-12-07 | 1.6 | `apps/web` (Next.js 16.4.3) | `next dev` reports that the installed Next.js version is affected by a published security advisory (npm advisories bulk API). | High | Upgrade Next.js in its own PR after checking the advisory. That's a dependency change, so the user should decide. |
