// European and American puts on a non-dividend-paying underlying.
export function tree(S, K, r, v, T, n, early = false) {
  const dt = T / n,
    h = v * Math.sqrt(dt),
    u = Math.exp(h),
    discount = Math.exp(-r * dt)
  const p = (1 / discount - 1 / u) / (u - 1 / u)
  if (!(p >= 0 && p <= 1)) throw Error('Invalid risk-neutral probability')
  const values = Array.from({ length: n + 1 }, (_, j) =>
    Math.max(0, K - S * Math.exp((2 * j - n) * h)),
  )
  for (let i = n - 1; i >= 0; i--) {
    for (let j = 0; j <= i; j++) {
      const hold = discount * ((1 - p) * values[j] + p * values[j + 1])
      values[j] = early
        ? Math.max(hold, K - S * Math.exp((2 * j - i) * h))
        : hold
    }
  }
  return values[0]
}
function normal(x) {
  const z = Math.abs(x),
    t = 1 / (1 + 0.2316419 * z)
  const tail =
    (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) *
    t *
    (0.31938153 +
      t *
        (-0.356563782 +
          t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return x < 0 ? tail : 1 - tail
}
export function analytic(S, K, r, v, T) {
  const a = v * Math.sqrt(T),
    d = (Math.log(S / K) + r * T) / a + a / 2
  return K * Math.exp(-r * T) * normal(a - d) - S * normal(-d)
}
export function run([spot, strike, vol, rate, months]) {
  const args = [spot, strike, rate / 100, vol / 100, months / 12]
  const exact = analytic(...args)
  const rows = Array.from({ length: 41 }, (_, i) => {
    const n = 20 + 10 * i
    return [n, tree(...args, n), tree(...args, n, true), exact]
  })
  const [, eu, us] = rows.at(-1)
  return {
    rows,
    stats: [us, exact, us - eu, Math.abs(eu - exact)].map(
      (x) => '$' + x.toFixed(4),
    ),
  }
}
