# Lattice Lab

**[Open the study](https://prashant-ambati.github.io/lattice-lab/)** · Set the sliders and replay size, then choose **Copy scenario link** to reproduce that configuration in another browser.

[Explore the C++ replay](https://prashant-ambati.github.io/lattice-lab/#replay) · [Native code and benchmark](native/)

**What does a put hedge cost to enter?** At 250 ms delay, mean cost rises from 0.130 to 1.801 basis points as underlying exposure increases from $10,000 to $1 million. Each scenario contains 3,539 complete simulated fills. Historical Deribit depth, one hour, January 1, 2024.

What is the right to exercise a put early worth?

[Open interactive demo](https://prashant-ambati.github.io/lattice-lab/)

Compare both tree prices at 420 steps. The premium uses the same grid for both contracts. Set rates to zero and watch it disappear. The European error measures the absolute gap to Black–Scholes.

## Independent pricing check

For a one-year put with spot and strike 100, volatility 20% and rate 5%, the absolute difference between the mean of adjacent CRR prices and the American PDE estimate falls from **$0.0997 to $0.0076** over four grid refinements. The European PDE error at the finest grid is −$0.00435. The residual difference matters when quoting to cents.

| Time steps | CRR even | CRR odd | American PDE | Mean tree minus PDE |
|---:|---:|---:|---:|---:|
|32|6.06365|6.13217|5.99820|0.09972|
|64|6.07753|6.11214|6.05669|0.03814|
|128|6.08409|6.10145|6.07642|0.01634|
|256|6.08726|6.09597|6.08404|0.00757|

### Solver design

In log spot x and time to maturity τ, solve ∂τV = σ²Vₓₓ/2 + (r − σ²/2)Vₓ − rV. Use N backward Euler steps and 2N+1 centered spatial nodes. The half-width covers the distance to strike, absolute drift and seven standard deviations. At the high boundary set the put to zero. At the low boundary use intrinsic value for American exercise and discounted strike less spot for European exercise.

Projected Gauss–Seidel clamps each American update to the exercise payoff. Stop when the largest update is below 1e−9 or fail after the iteration cap. The update tolerance does not control discretization or truncation error. Odd and even trees can straddle the limiting price. Averaging can help but agreement alone does not establish accuracy. Tests include 12 spot, volatility and maturity combinations, obstacle bounds and a European closed-form control.

### Reproduce the validation table

[Interactive validation](https://prashant-ambati.github.io/lattice-lab/#research) · [Full precision results](validation.csv) · [Research code](study.mjs) · [Tests](research.test.mjs)

```sh
node --test
node report.mjs > reproduced.csv
diff -u validation.csv reproduced.csv
```

The browser worker and Node report share the same study function. The CSV snapshot uses the default settings. Last digits may vary with the math library.

## Method and limits

Cox–Ross–Rubinstein tree · flat continuous rates · constant volatility · no dividends · hypothetical inputs.

At each node, discount the probability-weighted continuation value. For American exercise take the larger of that and intrinsic value. The chart samples even step counts, so odd/even oscillations may be hidden. No market calibration or volatility smile.

## Reproduce

Run `node --test` with Node 20+ and `python3 -m http.server 8000`. Open http://localhost:8000. No dependencies or API keys. Export the plotted data with CSV.

Default inputs: Spot · $ = 100, Strike · $ = 100, Volatility · % = 20, Rate · % = 5, Expiry · months = 12. Educational model only.
