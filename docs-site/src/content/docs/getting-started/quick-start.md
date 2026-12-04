---
title: Quick Start
description: Run the forward-Euler precision demo and see the value-type-generic integrator pattern
---

This guide runs the `euler_precision` demo and walks through the pattern it
demonstrates: the integrator is value-type generic, and the number system is a
template parameter.

## Run the demo

After [building](/mp-ode/getting-started/installation/):

```bash
./build/applications/euler_precision/euler_precision
```

The optional argument is the step count (default 64):

```bash
./build/applications/euler_precision/euler_precision 256
```

The demo integrates the linear decay ODE

$$
y' = -y, \qquad y(0) = 1
$$

over $[0, 1]$ with forward Euler, $y_{n+1} = y_n - h\,y_n$, and prints the
error $|y(1) - e^{-1}|$ for `double`, `float`, `cfloat<16,5>` and `posit<16,2>`.

## The pattern

The integrator is written once, as a template over the number type `T`
(from `applications/euler_precision/euler_precision.cpp`):

```cpp
template <typename T>
double euler_error(std::size_t steps) {
    T y = T(1);
    const T h = T(1) / T(static_cast<int>(steps));
    for (std::size_t s = 0; s < steps; ++s)
        y = y - h * y;
    return std::abs(static_cast<double>(y) - std::exp(-1.0));
}
```

Each number type is then a single instantiation:

```cpp
report<double>("double", steps);
report<float>("float", steps);
report<sw::universal::cfloat<16, 5>>("cfloat<16,5>", steps);
report<sw::universal::posit<16, 2>>("posit<16,2>", steps);
```

The Universal types come from their headers:

```cpp
#include <universal/number/posit/posit.hpp>
#include <universal/number/cfloat/cfloat.hpp>
```

## Next steps

The [roadmap](/mp-ode/roadmap/milestones/) lays out the value-type-generic
integrator library (Euler, RK4, adaptive RK45, and implicit steppers driving
MTL5 linear solvers) and the mixed-precision studies that follow.
