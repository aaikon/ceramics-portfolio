# Ceramics Portfolio

Static portfolio site for ceramic work. React 19 + TypeScript, built with Vite, output is a fully static `dist/`.

## Commands

| Command           | What it does                                               |
| ----------------- | ---------------------------------------------------------- |
| `npm run dev`     | Local dev server                                           |
| `npm run build`   | Typecheck + production build to `dist/`                    |
| `npm run preview` | Serve the built `dist/` locally                            |
| `npm run check`   | Typecheck, lint, format check, tests (run before every PR) |
| `npm run lint`    | oxlint (warnings fail)                                     |
| `npm run format`  | Prettier write                                             |
| `npm test`        | Vitest, single run                                         |

## Project layout

```
src/
  assets/images/  piece photos (imported, so Vite fingerprints them)
  components/     reusable UI components (PascalCase.tsx, test next to it as *.test.tsx)
  pages/          top-level views
  data/           portfolio content (pieces.ts) — content lives in code, no CMS
  types/          shared TS types (Piece, PieceImage)
  hooks/          custom hooks (useX.ts)
  lib/            framework-free helpers
  styles/         global CSS and design tokens (CSS custom properties)
  test/           Vitest setup
public/           files served as-is (favicon, robots.txt)
scripts/          repo tooling (branch-name check)
```

## Code conventions

- Function components with named props interfaces; no class components.
- `import type` for type-only imports (`verbatimModuleSyntax` is on).
- Styling: CSS Modules (`Component.module.css` next to the component) using the custom properties in `src/styles/global.css`; global rules only in `global.css`. Don't add a CSS framework without asking.
- Every image needs meaningful `alt` text. Keep images optimised (web-sized JPEG/WebP/AVIF).
- The site must stay static: no server runtime, no secrets in client code.
- Don't add dependencies without a reason stated in the PR.

## Deployment

GitHub Pages at https://aaikon.github.io/ceramics-portfolio/, deployed by `.github/workflows/deploy.yml` on every push to `main` (i.e. when a release PR merges). Only `main` may deploy to the `github-pages` environment.

- The site is served from `/ceramics-portfolio/`, and the deploy build passes that as Vite's `--base`. Import assets from `src/` (Vite rewrites them), and reference files in `public/` as `` `${import.meta.env.BASE_URL}file.ext` ``, never as a root-absolute `/file.ext`.
- To check the production build locally: `npm run build -- --base=/ceramics-portfolio/ && npm run preview`.
- GitHub Pages has no SPA fallback. If client-side routing is added, use hash routing or generate a `404.html`.

## Git workflow (always follow this)

Branches:

- `main` = production. Only receives PRs from `dev` (releases) or `hotfix/*`.
- `dev` = development / integration. All feature work merges here.
- Work branches: `<type>/<kebab-case-description>`, branched from `dev`. Types are the Conventional Commit types: `feat fix docs style refactor perf test build ci chore revert`, plus `hotfix` (branched from `main`). Example: `feat/gallery-grid`, `fix/lightbox-focus-trap`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org): `type(optional-scope): imperative summary`, e.g. `feat(gallery): add masonry grid`. commitlint enforces this in the `commit-msg` hook.

**When starting any new feature or change** (branching needs no confirmation, committing does):

1. `git switch dev && git pull` (skip the pull if there is no remote yet).
2. `git switch -c <type>/<description>` with a name matching the convention.
3. Make the change and run `npm run check`.
4. **Ask before committing.** Summarise what changed and wait for the user's OK before every commit, reverts included. Then commit in small, focused conventional commits.

**When the work is finished:**

1. Run `npm run check` and `npm run build`; fix anything that fails.
2. `git push -u origin <branch>`.
3. Open a PR into `dev` with `gh pr create --base dev`, title in Conventional Commit format (it becomes the squash-merge commit), body filled from `.github/pull_request_template.md`.
4. Report the PR URL. Don't merge it — the user reviews and merges.

Merge methods:

- PRs into `dev` (features, fixes, hotfix back-merges): **squash**. `dev` requires linear history.
- Release PRs `dev` → `main`: **create a merge commit**, never squash. Squashing leaves `main` with a commit `dev` doesn't have, so the branches drift apart and every later release re-lists old commits and risks conflicts.
- Hotfix PRs `hotfix/*` → `main`: squash.

Never commit or push directly to `main` or `dev` (the pre-commit hook blocks commits there). Never force-push shared branches. Releases (`dev` → `main`) use the `release` skill.

Hooks: `pre-commit` blocks main/dev, checks the branch name and runs lint-staged; `commit-msg` runs commitlint; `pre-push` runs `npm run check`. Don't bypass them with `--no-verify`.

## Ideas and todos

The backlog lives in GitHub Issues, not in a file. Ideas are labelled `idea`. When an idea is fleshed out enough to build, it also gets the `ready` label. Bugs are labelled `bug`.

- When the user mentions an idea or a "we should…/later…" item that isn't being built right now, offer to capture it: `gh issue create --label idea --title "…" --body "…"`.
- To see the backlog: `gh issue list --label idea`; ready to build: `gh issue list --label ready`.
- When building from an issue, name the branch after it (`feat/<issue-topic>`) and put `Closes #<n>` in the PR body so merging closes the issue.
