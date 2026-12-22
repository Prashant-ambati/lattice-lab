import { tree, analytic } from './model.mjs'

// Backward Euler in log(S), centered at spot. Project each Gauss-Seidel
// update onto the intrinsic-value obstacle for American exercise.
export function pde(S, K, r, v, T, n, american = true) {
  const dt = T / n,
    dx =
      (Math.abs(Math.log(K / S)) +
        Math.abs(r - (v * v) / 2) * T +
        7 * v * Math.sqrt(T)) /
      n
  const drift = ((r - (v * v) / 2) * dt) / (2 * dx),
    variance = (v * v * dt) / (2 * dx * dx)
  const a = variance - drift,
    b = 1 + 2 * variance + r * dt,
    c = variance + drift
  if (Math.min(a, c) < 0) throw Error('Refine spatial grid')
  const payoff = Float64Array.from({ length: 2 * n + 1 }, (_, i) =>
    Math.max(0, K - S * Math.exp((i - n) * dx)),
  )
  const u = payoff.slice(),
    old = u.slice()
  for (let k = 1; k <= n; k++) {
    old.set(u)
    u[0] = american
      ? payoff[0]
      : Math.max(0, K * Math.exp(-r * k * dt) - S * Math.exp(-n * dx))
    for (let sweep = 0; ; sweep++) {
      let error = 0
      for (let j = 1; j < 2 * n; j++) {
        const x = (old[j] + a * u[j - 1] + c * u[j + 1]) / b
        const next = Math.max(american ? payoff[j] : 0, x)
        error = Math.max(error, Math.abs(next - u[j]))
        u[j] = next
      }
      if (error < 1e-9) break
      if (sweep >= 2000) throw Error('Iteration limit')
    }
  }
  return u[n]
}
export function study([S, K, v, r, m]) {
  const args = [S, K, r / 100, v / 100, m / 12],
    ref = analytic(...args)
  return [32, 64, 128, 256].map((n) => {
    const us = tree(...args, n, true),
      odd = tree(...args, n + 1, true),
      fd = pde(...args, n)
    return [n, us, odd, fd, (us + odd) / 2 - fd, pde(...args, n, false) - ref]
  })
}
export const title = 'Do two pricing methods agree?'
export const headers = [
  'Steps',
  'CRR even ($)',
  'CRR odd ($)',
  'PDE ($)',
  'Mean CRR − PDE ($)',
  'Euro PDE error ($)',
]
export const detail =
  'Compare adjacent American trees (N and N+1) with a separate finite difference solver. The last column checks European PDE pricing against Black–Scholes. A small gap can occur by chance. Inspect all four resolutions.'
export const defaults = [100, 100, 20, 5, 12]
export function summary(rows) {
  const gap = (r) => Math.abs(r[4]).toFixed(4)
  return (
    'Absolute American price gap from coarse to fine grid · $' +
    gap(rows[0]) +
    ' → $' +
    gap(rows.at(-1))
  )
}
export const uncertainty = () =>
  'Grid disagreement measures numerical sensitivity. It does not bound model error.'
