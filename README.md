# Lattice Lab

What is the right to exercise a put early worth?

[Open interactive demo](https://prashant-ambati.github.io/lattice-lab/)

Compare both tree prices at 420 steps. The premium uses the same grid for both contracts. Set rates to zero and watch it disappear. The European error measures the absolute gap to Black–Scholes.

## Method and limits

Cox–Ross–Rubinstein tree · flat continuous rates · constant volatility · no dividends · hypothetical inputs.

At each node, discount the probability-weighted continuation value. For American exercise take the larger of that and intrinsic value. The chart samples even step counts, so odd/even oscillations may be hidden. No market calibration or volatility smile.

## Reproduce

Run `node --test` with Node 20+ and `python3 -m http.server 8000`. Open http://localhost:8000. No dependencies or API keys. Export the plotted data with CSV.

Default inputs: Spot · $ = 100, Strike · $ = 100, Volatility · % = 20, Rate · % = 5, Expiry · months = 12. Educational model only.
