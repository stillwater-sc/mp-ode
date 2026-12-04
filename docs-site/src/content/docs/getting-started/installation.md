---
title: Installation
description: How to build mp-ode and run its smoke test
---

mp-ode is a header-only C++20 library. Its two dependencies,
[MTL5](https://github.com/stillwater-sc/mtl5) (linear algebra) and
[Universal](https://github.com/stillwater-sc/universal) (number types), are
pulled automatically via CMake's FetchContent -- you do not need to install them
separately.

## Requirements

| Requirement | Minimum version |
|-------------|----------------|
| C++ standard | C++20 |
| CMake | 3.22 |

## Clone and build

```bash
git clone https://github.com/stillwater-sc/mp-ode.git
cd mp-ode

cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j
```

CMake first looks for installed copies of Universal and MTL5 with
`find_package`. When it does not find them, it fetches their headers from
GitHub.

## Run the smoke test

```bash
ctest --test-dir build --output-on-failure
```

The smoke test integrates a linear decay system with forward Euler in `double`,
`float`, `cfloat<16,5>` and `posit<16,2>`.

## Build options

| Option | Default | Builds |
|--------|---------|--------|
| `MPODE_BUILD_APPLICATIONS` | ON | the demonstration programs under `applications/` |
| `MPODE_BUILD_TESTS` | ON | the smoke tests under `tests/` |

## Use local MTL5 and Universal checkouts

To use local checkouts instead of fetching from GitHub:

```bash
cmake -B build \
  -DFETCHCONTENT_SOURCE_DIR_MTL5=../mtl5 \
  -DFETCHCONTENT_SOURCE_DIR_UNIVERSAL=../universal
```

## Layout

```
applications/euler_precision/   # forward Euler accuracy across precisions
include/sw/mp_ode/              # shared composition-layer headers
tests/                          # smoke tests
docs/roadmap.md                 # milestones and known integration work
docs-site/                      # this documentation site
```
