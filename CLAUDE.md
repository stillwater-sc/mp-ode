# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository.

## Project Overview

mp-ode is the **integration layer** for mixed-precision ODE solvers.
It composes two header-only sister libraries:

- [MTL5](https://github.com/stillwater-sc/mtl5) — C++20 linear algebra.
- [Universal](https://github.com/stillwater-sc/universal) — parameterized number
  systems (`cfloat`, `posit`, ...).

**Architectural rule:** MTL5 is the general linear-algebra layer and MUST NOT
depend on Universal. All MTL5 + Universal coupling lives here in mp-ode.

## Build Commands

```bash
# Dependencies are pulled automatically via FetchContent.
cmake -B build -DCMAKE_BUILD_TYPE=Release -Wno-dev
cmake --build build -j
ctest --test-dir build --output-on-failure

# Use local sister checkouts instead of fetching from GitHub:
cmake -B build -DFETCHCONTENT_SOURCE_DIR_MTL5=../mtl5 \
               -DFETCHCONTENT_SOURCE_DIR_UNIVERSAL=../universal
```

## Architecture

- Header-only composition under `include/sw/mp_ode/`. Namespace: `sw::mp_ode`.
- CMake: INTERFACE library `sw::mp_ode` linking MTL5 + Universal. Options:
  `MPODE_BUILD_APPLICATIONS`, `MPODE_BUILD_TESTS`.
- `applications/` — demonstration programs (each its own CMakeLists).
- `tests/` — lightweight self-checking executables (no external framework);
  register with `mpode_add_test`.
- `docs/roadmap.md` — milestones and known integration work.

## Conventions

- C++20, header-only. Match the sister repos (mtl5, mp-spice) for style and
  CMake structure.
- Conventional Commits. Feature branches + PRs to `main`; CI must pass.
- Never commit build artifacts or downloaded data.

## Documentation Site Architecture

The docs site (`docs-site/`) is an Astro/Starlight site deployed to GitHub Pages
at https://stillwater-sc.github.io/mp-ode/ by `.github/workflows/docs.yml`.

**CRITICAL RULE: `docs-site/src/content/docs/` is 100% GENERATED — NEVER write or edit files there.**

All documentation content lives in `docs/`:

- `docs/site/` — Starlight-specific MDX pages (the splash `index.mdx` with its hero and cards)
- `docs/getting-started/` — Installation, quick start
- `docs/roadmap.md` — milestones and known integration work (served at `/roadmap/milestones/`)
- `docs/img/` — Images, if any (copied to `docs-site/public/img/`)

The build pipeline (`npm run build` in `docs-site/`):
1. `sync-content.mjs` wipes `src/content/docs/` entirely
2. Copies `docs/site/*.mdx` verbatim (already have frontmatter; an `editUrl` is added if missing)
3. Transforms `docs/**/*.md` → adds YAML frontmatter from the H1 and an `editUrl`, rewrites `.md` links and `../img/` paths
4. Copies `docs/img/` → `public/img/`
5. Astro builds the static site from the generated content

`docs-site/public/favicon.svg` is tracked and is not touched by the sync.

To add a new doc page:
1. Write the `.md` file in `docs/<category>/` (pure markdown, H1 heading, no frontmatter needed)
2. Add the mapping to `FILE_MAP` in `docs-site/sync-content.mjs`
3. If it's a new sidebar section, add to `sidebar` in `docs-site/astro.config.mjs`

```bash
# Preview locally
cd docs-site && npm install && npm run dev
```
