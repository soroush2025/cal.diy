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
