# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with
code in this repository.

## Project Overview

React Photo Album is a responsive photo gallery component library for React
(18, 19) with three layout modes: rows, columns, and masonry. It supports SSR,
infinite scroll, and ships with full TypeScript types.

## Common Commands

- **Build**: `npm run build` (clean + steamroll + lightningcss)
- **Dev server**: `npm run dev` (vite dev server using `dev/vite.config.ts`)
- **Watch mode**: `npm start` (clean + parallel watch builds)
- **Type check**: `npm run typecheck` (tsc, covers `src`, `dev`, the vitest
  configs, and `test` except `test/package`; the build only checks `src`)
- **Test**: `npm test` (vitest run, 100% coverage threshold required)
- **Test build output**: `npm run test:dist` (public API specs against `dist`,
  requires a build)
- **Test package**: `npm run test:package` (packs the library and checks types,
  exports, SSR, and client boundaries as a consumer, requires a build)
- **Test with UI**: `npm run test:ui`
- **Lint**: `npm run lint` (runs `lint:js` and `lint:css`)
  - `lint:js`: oxlint, type-aware: `correctness` category + a few opt-ins in
    `.oxlintrc.json`
  - `lint:css`: stylelint with `stylelint-config-recommended` and
    `stylelint-plugin-use-baseline`, which rejects CSS features newer than the
    Baseline year in `.browserslistrc`
- **Format**: `npm run format` (oxfmt, writes in place)
- **Full CI**: `npm run ci` (typecheck + build + test + test:dist +
  test:package + lint + size)

## Architecture

### Layout Algorithms (`src/layouts/`)

Pure functions that compute photo positions without React dependencies:

- **Rows** (`rows/`): Dynamic programming on a DAG to find optimal row breaks
  minimizing squared deviation from target row height
- **Columns** (`columns/`): Dynamic programming to find the optimal partition of
  photos into a fixed number of columns
- **Masonry** (`masonry/`): Greedy algorithm placing each photo in the shortest
  column

### Component Layers

1. **Static layer** (`src/static/`): Core rendering logic with no hooks,
   SSR-compatible. `StaticPhotoAlbum` renders the computed layout.
2. **Client layer** (`src/client/`): Adds `useContainerWidth` hook
   (ResizeObserver) for responsive behavior. Exports `RowsPhotoAlbum`,
   `ColumnsPhotoAlbum`, `MasonryPhotoAlbum`, and a generic `PhotoAlbum` with a
   `layout` prop.
3. **SSR layer** (`src/ssr/`): Breakpoint-based rendering for zero-CLS
   server-side rendering.
4. **Server layer** (`src/server/`): Server-only component utilities.
5. **Scroll layer** (`src/scroll/`): Infinite scroll with offscreen rendering
   optimization.

### Package Entry Points

The library ships multiple entry points: `.` (main), `./ssr`, `./scroll`,
`./server`, plus CSS files (`./rows.css`, `./columns.css`, `./masonry.css`,
`./styles.css`).

### Build Pipeline

`steamroll` (flattens the source into a few chunks and emits `.js` and `.d.ts`
with the project's own `tsc`; entries come from `exports` in `package.json`) →
`lightningcss-build` (bundles `@import`s, lowers nesting, minifies).

`"use client"` directives live in the `index.ts` files of the client modules.
steamroll keeps them, and never mixes client and server code in one chunk.

Browser targets come from `.browserslistrc` (`baseline 2022 with downstream`).
Keep the `available` year in `stylelint.config.js` in sync with it.

## Testing

- Tests live in `test/`; the specs use vitest with jsdom environment
  - `test/api/`: specs that import only the public entries (`src`, `src/ssr`,
    `src/scroll`, `src/server`); `npm run test:dist` also runs them against
    `dist`
  - `test/internal/`: specs that import internal modules; run against `src` only
  - `test/package/`: checks of the packed library, run by `node --test`
- `vitest.setup.ts` stubs `ResizeObserver`, `IntersectionObserver`, and
  `HTMLElement` dimensions
- Coverage thresholds: 100% on all `src/**` files (excluding `index.ts`,
  `types.ts`)

## Code Conventions

- `no-console: error` — no console statements
- Unused variables must be prefixed with `_`
- oxfmt: 120 char width (80 + prose wrap for markdown)
- Conventional commits enforced via commitlint
- Types are centralized in `src/types.ts`
