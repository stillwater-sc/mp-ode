# Getting started

mp-ode is header-only C++20. It composes two header-only sister libraries:

- [MTL5](https://github.com/stillwater-sc/mtl5) for linear algebra;
- [Universal](https://github.com/stillwater-sc/universal) for parameterized
  number systems (`cfloat`, `posit`, ...).

MTL5 deliberately has no dependency on Universal: it is the general
linear-algebra layer. mp-ode is the integration layer where MTL5's algorithms
meet Universal's number types.

## Build

```bash
git clone https://github.com/stillwater-sc/mp-ode.git
cd mp-ode
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j

# Run the smoke test
ctest --test-dir build --output-on-failure

# Run the forward-Euler precision demo (optional arg: step count)
./build/applications/euler_precision/euler_precision
```

CMake first looks for installed copies of Universal and MTL5 through
`find_package`. When it does not find them, it fetches their headers from GitHub
with FetchContent.

| option | default | builds |
|---|---|---|
| `MPODE_BUILD_APPLICATIONS` | ON | the demonstration programs under `applications/` |
| `MPODE_BUILD_TESTS` | ON | the smoke tests under `tests/` |

## Use local MTL5 and Universal checkouts

To use local checkouts instead of fetching from GitHub:

```bash
cmake -B build \
  -DFETCHCONTENT_SOURCE_DIR_MTL5=../mtl5 \
  -DFETCHCONTENT_SOURCE_DIR_UNIVERSAL=../universal
```

## The demo

`euler_precision` integrates the linear decay ODE y' = -y, y(0) = 1, over
[0, 1] with forward Euler, and prints |y(1) - exp(-1)| for `double`, `float`,
`cfloat<16,5>` and `posit<16,2>`. The step count defaults to 64; pass another as
the first argument.

## Layout

```
applications/euler_precision/   forward Euler accuracy across precisions
include/sw/mp_ode/              shared composition-layer headers (namespace sw::mp_ode)
tests/                          smoke tests
docs/                           this site's content
docs-site/                      the Astro/Starlight site that publishes it
```
