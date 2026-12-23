# Lattice Lab

[Standalone showcase](https://prashant-ambati.github.io/lattice-lab/showcase/) · **[Open application](https://prashant-ambati.github.io/lattice-lab/)** · [Research and validation](https://prashant-ambati.github.io/lattice-lab/research.html) · [Native benchmark](native/)

Build up to ten European call and put legs and inspect the net expiry payoff, time and volatility scenario, current fair value and delta.

[![Workspace preview](workspace.png)](https://prashant-ambati.github.io/lattice-lab/)

## Workflow

Start with the bull spread. The long 95 call costs $9 per unit, the short 110 call receives $3. With a 100-unit multiplier the expiry break-even is $101, the most you can lose is $600 and the maximum gain is $900. Change the strike or add a leg, then run again.

All legs share a maturity. Prices use Black–Scholes with put-call parity, flat volatility, continuous rates and zero dividends. Delta uses a centered spot bump of 0.1%. Expiry extrema use zero, strike knots and the final slope, even when a strike falls outside the plotted window. No volatility surface, financing, transaction costs or margin. The separate research view compares American and European puts.

Run the analysis after editing inputs. **Save run** stores a copy in local browser storage. **Library** lets you restore, compare or remove saved runs. Export the chart and result table as CSV or print the report. **Export project** includes parameters and any imported prices in a JSON file. Use **Open file** on another device to reproduce the inputs. Keep files containing private data confidential. Clearing browser storage removes saved runs. There is no account sync, price feed or brokerage connection.

## Run locally

Serve the repository root with `python3 -m http.server 8000` and open http://localhost:8000. Run `node --test` with Node 20+. The app uses local modules and bundled fonts. No server-side processing or API keys. Educational analysis only.

## Research archive

The research view uses separate settings. Open it to change the original study inputs, copy a scenario link or inspect the C++ replay.

[Explore the C++ replay](https://prashant-ambati.github.io/lattice-lab/#replay) · [Native code and benchmark](native/)

**What does a put hedge cost to enter?** At 250 ms delay, mean cost rises from 0.130 to 1.801 basis points as underlying exposure increases from $10,000 to $1 million. Each scenario contains 3,539 complete simulated fills. Historical Deribit depth, one hour, January 1, 2024.

What is the right to exercise a put early worth?

[Open research view](https://prashant-ambati.github.io/lattice-lab/research.html)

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
