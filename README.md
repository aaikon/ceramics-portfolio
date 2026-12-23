# Ceramics Portfolio

A static portfolio site for ceramic work, built with React, TypeScript and Vite.

## Getting started

Requires Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev
```

`npm run build` produces a fully static site in `dist/`.

## Deployment

The site is live at https://aaikon.github.io/ceramics-portfolio/. It deploys automatically to GitHub Pages whenever `main` changes (when a release PR from `dev` merges).

## Adding work

Add photos to `src/assets/images/` and an entry to `src/data/pieces.ts` (see the `Piece` type in `src/types/piece.ts`).

## Contributing

- `main` is production, `dev` is development. Branch from `dev` as `<type>/<description>` (e.g. `feat/gallery-grid`) and open a PR back into `dev`.
- Commits and PR titles follow [Conventional Commits](https://www.conventionalcommits.org).
- `npm run check` runs typecheck, lint, format check and tests; the pre-push hook and CI run it too.

See [CLAUDE.md](./CLAUDE.md) for the full conventions.
