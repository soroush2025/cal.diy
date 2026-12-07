# Out-of-scope findings

Issues, bugs and tasks found during the fa/RTL work that this work will not fix.
Add a row whenever one is found; do not fix silently.

| # | Date | Phase/step | Area/file | Description | Severity | Suggested fix |
|---|------|-----------|-----------|-------------|----------|---------------|
| 1 | 2026-12-07 | Exploration | `i18n.json` | Six locale folders exist on disk but are not in `targets`: hr, iw, lv, sk, ta, th, so they can't be selected in the UI. | Low | Add them to `targets` (`iw` duplicates `he`, so remove it instead). |
| 2 | 2026-12-07 | Exploration | root `package.json` (`prisma.seed`) | Points to `./packages/prisma/seed.ts`, which doesn't exist (the real seed is `scripts/seed.ts` through the `seed-basic` script). | Low | Point it at the real seed or remove the field. |
| 3 | 2026-12-07 | Exploration | `packages/prisma/docker-compose.yml` vs `.env.example` | The dev compose creates database `cal-saml`, but `DATABASE_URL` uses `calendso`. | Low | Align the database names or document the difference. |
| 4 | 2026-12-07 | Exploration | README / repo root | The README says to run `nvm use`, but there is no `.nvmrc`. The Dockerfile uses Node 22. | Low | Add `.nvmrc` with `22`. |
