# GitHub Pages

**[Open the live course](https://brianlukonsolo.github.io/langchain-langgraph-field-guide/)**

## Automatic publishing

Every push to **`main`** automatically triggers GitHub's built-in Pages deployment. This includes merged pull requests and edits committed through GitHub. Pushes to other branches do not replace the live site. Deployment takes a short time; inspect the **pages build and deployment** run under the repository's Actions tab for its result.

Repository **Settings → Pages → Build and deployment** is configured as:

- Source: **Deploy from a branch**
- Branch: **`main`**
- Folder: **`/ (root)`**

The course uses native browser modules and a relative stylesheet link, so Pages serves the source directly without a separate Vite build or a generated deployment branch. The root `.nojekyll` tells Pages to skip Jekyll. Asset URLs resolve to `public/` for native hosting and to the bundled public-asset location for Vite/Docker.

To publish an update:

```sh
# Edit and test the course, then:
git add <changed-files>
git commit -m "Update course"
git push origin main
```

No manual publish command, local Git hook, personal access token, or generated `gh-pages` update is required. The old `gh-pages` branch is historical and is no longer the publishing source. The independent course CI workflow does not gate Pages publication, so run the relevant checks before merging or pushing changes.

Python labs remain local/container exercises. Browser progress and your Light/Paper/Dark theme choice are stored per browser origin, so localhost and github.io preferences are separate.

## Preview the native Pages site

```sh
npm ci
npm run preview:source
# Open http://127.0.0.1:4175/langchain-langgraph-field-guide/
```

In another terminal, set `COURSE_PAGES_URL` to that trailing-slash address and run `node scripts/check-pages.mjs`. The check covers all 24 lesson routes and their code, architecture/source downloads, public assets, layout overflow, themes, and browser errors at desktop and mobile widths.

## Docker and bundled builds

`npm run build` still creates the optimised root-hosted Docker frontend. `npm run build:pages` remains available for testing a bundled build under the repository prefix, but its `dist` output is not the active GitHub Pages source.

```sh
npm run build:pages
npm run preview -- --base=/langchain-langgraph-field-guide/ --port 4174
# In another terminal, with COURSE_PAGES_URL unset:
node scripts/check-pages.mjs
```

## Deployment verification

To check the actual public site, set `COURSE_PAGES_URL=https://brianlukonsolo.github.io/langchain-langgraph-field-guide/` and run `node scripts/check-pages.mjs`. The script detects whether it is checking native source or bundled output and validates the appropriate asset paths.

GitHub's built-in Pages deployment is separate from this repository's custom course CI. The latter was blocked by an account billing restriction during project creation; native Pages publication previously succeeded. If a future deployment fails, inspect that specific run rather than assuming the custom CI result determines Pages status.

Official references, checked 18 December 2026:

- [Publish from a branch](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages REST API](https://docs.github.com/en/rest/pages/pages)
- [Troubleshoot a locked account](https://docs.github.com/en/billing/how-tos/troubleshooting/locked-account)
