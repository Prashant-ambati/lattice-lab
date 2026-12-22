#pragma once
#include <algorithm>
#include <array>
#include <cmath>
// Hedge a hypothetical long put. Compute its European delta from the
// first branch of a zero-rate recombining tree.
inline double delta(double spot, double strike, double vol, double years) {
  constexpr int n = 128;
  double h = vol * std::sqrt(years / n), u = std::exp(h), p = 1 / (1 + u);
  std::array<double, n + 1> pay{};
  for (int i = 0; i <= n; i++)
    pay[i] = std::max(0., strike - spot * std::exp((2 * i - n) * h));
  for (int i = n - 1; i >= 1; --i)
    for (int j = 0; j <= i; ++j)
      pay[j] = (1 - p) * pay[j] + p * pay[j + 1];
  return (pay[1] - pay[0]) / (spot * (u - 1 / u));
}
struct Order {
  int side;
  double weight;
  int quantity(int face) const {
    return std::max(10, 10 * int(std::round(weight * face / 10)));
  }
};
struct Experiment {
  double strike = 0;
  Order decide(double mid) {
    if (!strike)
      strike = mid;
    return {1, -delta(mid, strike, .6, 7. / 365)};
  }
};
