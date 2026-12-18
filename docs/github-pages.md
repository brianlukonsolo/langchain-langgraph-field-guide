# GitHub Pages

The public site address is:

**https://brianlukonsolo.github.io/langchain-langgraph-field-guide/**

Published successfully on 18 December 2026. The [Pages deployment](https://github.com/brianlukonsolo/langchain-langgraph-field-guide/actions/runs/50214252155) completed successfully. The live HTTPS site passed desktop/mobile browser checks for routes, downloads, public assets, layout overflow, and browser errors.

The static course can run on Pages without Docker or an agent backend. Python labs remain local/container exercises. Browser progress is stored per browser origin, so progress on localhost and github.io is separate.

## Deployment

The source remains on `main`. A prebuilt site is published to the root of `gh-pages`, including `.nojekyll` to skip Jekyll processing. The Pages publishing source must be set to `gh-pages` and `/ (root)` in the repository's **Settings → Pages**.

```sh
npm ci
npm run build:pages
# Preview with the same repository prefix:
npm run preview -- --base=/langchain-langgraph-field-guide/ --port 4174
# In a second terminal:
node scripts/check-pages.mjs
```

After committing tested source changes:

```sh
npm run publish:pages
```

The publishing script builds the site with the repository prefix, creates a deployment commit using a temporary Git index, and pushes `gh-pages` without switching the current source checkout or rewriting branch history. It requires an authenticated Git remote with push permission. GitHub still has to complete its Pages deployment before the site is available.

The regular `npm run build` keeps root-relative hosting for the Docker container. Public asset links use Vite's base URL so downloads and images work in both deployments. Hash routes allow direct links such as `/#lesson/state` under the site prefix without server rewrite rules.

## Deployment checks

Set `COURSE_PAGES_URL` to the trailing-slash Pages URL, then run `node scripts/check-pages.mjs` to check the live site. The check covers desktop/mobile rendering, a lesson route, architecture and source downloads, public assets, layout overflow, and browser errors.

## GitHub account restrictions

GitHub Pages branch publishing also deploys through a GitHub Actions workflow. `.nojekyll` skips Jekyll processing; it does not bypass account-level restrictions. If the account's billing lock blocks deployment, resolve the account restriction in GitHub billing settings and rerun the Pages deployment. No payment details are stored or changed by this project.

Official references, checked 18 December 2026:

- [Configure a Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages REST API](https://docs.github.com/en/rest/pages/pages)
- [Actions billing, including free Pages runners](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [Troubleshoot a locked account](https://docs.github.com/en/billing/how-tos/troubleshooting/locked-account)
