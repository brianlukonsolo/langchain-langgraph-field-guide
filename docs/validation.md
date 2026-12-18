# Release validation — 18 December 2026

These results describe checks actually performed during project creation, rather than a production certification.

| Check | Observed result |
|---|---|
| Frontend production build | Passed locally and inside the multi-stage Docker build |
| Python regression suite, Windows / Python 3.12.3 | 25 passed |
| Python regression suite, Linux Python 3.12 container | 25 passed |
| Chromium desktop and mobile browser suite against Nginx container | 16 passed, including theme defaults and persistence |
| Python lesson-example syntax | All 21 Python examples compiled; 3 shell lessons excluded |
| Automated axe checks, WCAG 2 A/AA and 2.1 AA tags | Zero reported violations on overview, curriculum, systems lesson, architecture, labs, and sources across Light, Paper, and Dark (18 combinations) |
| Primary-source HTTP checks | All 33 reference pages returned HTTP 200 |
| Fresh PyPI metadata | Confirmed LangChain 1.7.0, LangGraph 1.3.4, langchain-openai 1.8.11, checkpoint-sqlite 3.2.0 |
| Python dependency consistency | `pip check` found no broken requirements |
| npm dependency audit | Zero reported vulnerabilities at check time |
| Frontend container health | Healthy; `/health` returned HTTP 200 |
| Docker Desktop | Installed 4.103.0; engine 29.10.2 and Compose v5.8.1 running |
| Visual inspection | Desktop/mobile course screenshots, generated banner, and full architecture poster reviewed |
| GitHub-hosted course CI | Blocked before execution by the account's billing lock; no hosted test result is claimed |
| GitHub Pages deployment | Successful; live HTTPS site passed desktop/mobile route, download, asset, layout, and browser-error checks |

## Meaningful behaviours covered

- All 24 lesson routes render assignments, knowledge checks, and source links.
- Terminal syntax highlighting preserves source text; copy round-trips through the browser clipboard (normalising Windows line endings).
- Search supports concept matches and empty results.
- Progress and quiz answers survive a browser reload; completion can be undone.
- Mobile navigation opens and closes and the checked pages fit their viewport.
- The architecture simulation covers approve, reject, and missing evidence, with explicit effect counts.
- Retrieval filters tenant before ranking and returns no evidence for an unknown tenant.
- Budgets reject invalid/excess consumption without changing the ledger.
- Dynamic graph fan-out merges independent results and handles an empty workload.
- A review interrupt occurs before any effect; rejection never writes.
- Malformed decisions cannot reach execution. An empty resume payload leaves the current LangGraph workflow paused.
- Closing and rebuilding the graph resumes a SQLite-backed pending review.
- Failure immediately after a committed resolution can be retried without creating another resolution.
- Reusing an operation key with a changed payload is rejected.

## Limits

### Themes and automatic-publishing follow-up

The themes release added Light, Paper, and Dark, with saved preferences. All 16 browser checks passed on the Vite development server and the rebuilt Docker/Nginx container. Native-source and bundled Pages previews passed desktop/mobile checks of all 24 lessons, asset/download paths, theme switching and persistence, and browser errors. Paper is now the default; existing saved choices remain respected.

Pages is configured to publish native browser modules directly from `main` at repository root, using `.nojekyll`. This allows GitHub's built-in Pages deployment to publish each main-branch push without relying on the blocked custom course CI. See [github-pages.md](github-pages.md) for the current publishing setup.

The repository settings were verified through GitHub's API: `build_type=legacy`, source `main` at `/`, HTTPS enforced, and the `github-pages` environment permits deployments from `main`.

### GitHub Pages follow-up

The [Pages deployment](https://github.com/brianlukonsolo/langchain-langgraph-field-guide/actions/runs/50214252155) completed successfully on 18 December 2026, independently of the blocked course CI. The live site is **https://brianlukonsolo.github.io/langchain-langgraph-field-guide/**. The source changes passed all 14 regular browser tests plus the repository-prefix deployment checks at 1440px and 390px widths. Those deployment checks were also run successfully against the actual public HTTPS site. This is deployment and browser evidence, not a claim that the blocked hosted course test job ran.

The initial [GitHub Actions run](https://github.com/brianlukonsolo/langchain-langgraph-field-guide/actions/runs/50212117991) did not start. GitHub's check annotation states: "The job was not started because your account is locked due to a billing issue." This is an account-level hosting restriction. The passing Windows, Docker/Linux, browser, and accessibility results above were run locally. After resolving the account restriction, rerun the workflow to obtain hosted CI evidence.

The optional paid live-provider lab was import/compilation checked with a fake model, but **no live provider API call was made**. Its account-specific model availability, model quality, and external-service behaviour are not established by this report.

Automated accessibility checks cover the listed routes and default states; they are not a complete manual accessibility audit. Browser tests use Chromium desktop and mobile emulation, not physical devices or every browser engine. No production load benchmark, penetration test, enterprise authentication, shared database deployment, remote effect service, or production readiness claim is included.

See [source-verification.json](source-verification.json) for timestamped link and package evidence, [sources.md](sources.md) for claim/reference scope, and [capstone-rubric.md](capstone-rubric.md) for the production extensions to implement.

## Reproduce

```sh
npm ci
npx playwright install chromium
node scripts/export-course.mjs
python -m pip install -r requirements.lock
python -m pip check
python -m pytest -q
node scripts/check-snippets.mjs
docker compose up --build -d --wait
# Set COURSE_URL=http://127.0.0.1:8080 in your shell for container browser tests.
npm test
node scripts/accessibility.mjs
docker compose --profile labs run --build --rm labs
node scripts/check-sources.mjs
```

Use the virtual environment's Python or set `COURSE_PYTHON` to its executable for the snippet script. Without COURSE_URL, browser tests start a separate local Vite development server. The accessibility script defaults to the Nginx container at port 8080.
