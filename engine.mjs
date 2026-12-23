import { analytic } from './model.mjs'
export const inputs = [
  ['Spot · $', 1, 100000, 0.01],
  ['Days to expiry', 1, 1825, 1],
  ['Volatility · %', 1, 200, 0.1],
  ['Annual rate · %', -5, 30, 0.1],
  ['Scenario days elapsed', 0, 1825, 1],
  ['Volatility shock · points', -100, 100, 0.1],
]
export const initial = {
  values: [100, 90, 28, 4, 45, 14],
  legs: [
    ['Call', 1, 95, 9],
    ['Call', -1, 110, 3],
  ],
}
export const presets = {
  'Bull spread': initial,
  Straddle: {
    values: [100, 45, 35, 4, 20, 0],
    legs: [
      ['Put', 1, 100, 5],
      ['Call', 1, 100, 5],
    ],
  },
  'Iron condor': {
    values: [100, 60, 25, 4, 25, -3],
    legs: [
      ['Put', 1, 85, 0.4],
      ['Put', -1, 95, 2],
      ['Call', -1, 105, 2.5],
      ['Call', 1, 115, 0.7],
    ],
  },
}
export function price(type, S, K, r, v, days) {
  if (days === 0) return Math.max(0, type === 'Put' ? K - S : S - K)
  const T = days / 365,
    k = K * Math.exp(-r * T)
  if (S === 0) return type === 'Put' ? k : 0
  const put = Math.min(k, Math.max(0, k - S, analytic(S, K, r, v, T)))
  return type === 'Put' ? put : Math.max(0, put + S - k)
}
export function compute({ values, legs }) {
  const [spot, days, vol, rate, elapsed, shock] = values
  if (elapsed > days || vol + shock <= 0)
    throw Error(
      'Keep elapsed days within the term and shocked volatility above zero.',
    )
  if (
    !Array.isArray(legs) ||
    legs.length < 1 ||
    legs.length > 10 ||
    legs.some(
      ([t, q, k, p]) =>
        !['Put', 'Call'].includes(t) ||
        !Number.isInteger(q) ||
        !q ||
        Math.abs(q) > 1000 ||
        !Number.isFinite(k) ||
        k <= 0 ||
        k > 1e6 ||
        !Number.isFinite(p) ||
        p < 0 ||
        p > 1e6,
    )
  )
    throw Error(
      'Use 1–10 legs with nonzero integer quantities (±1,000), positive strikes and nonnegative premiums.',
    )
  const sum = (f) =>
    legs.reduce((a, [t, q, k, p]) => a + 100 * q * f(t, k, p), 0)
  const value = (s, d, v) =>
    sum((t, k, p) => price(t, s, k, rate / 100, v / 100, d) - p)
  const end = (x) => value(x, 0, vol),
    now = (x) => value(x, days, vol),
    scenario = (x) => value(x, days - elapsed, vol + shock)
  const strikes = [...new Set([0, ...legs.map((l) => l[2])])].sort(
    (a, b) => a - b,
  )
  const last = strikes.at(-1),
    slope = sum((t) => Number(t === 'Call'))
  const knots = strikes.map(end),
    roots = []
  for (let i = 1; i < strikes.length; i++) {
    const a = knots[i - 1],
      b = knots[i]
    if (a * b < 0)
      roots.push(strikes[i - 1] + ((strikes[i] - strikes[i - 1]) * a) / (a - b))
    if (b === 0) roots.push(strikes[i])
  }
  if (slope && -end(last) / slope > 0) roots.push(last - end(last) / slope)
  const hi = Math.max(last * 1.2, spot * 1.55),
    lo = Math.min(spot * 0.45, strikes[1] * 0.75)
  const grid = [
    ...new Set([
      ...strikes.slice(1),
      spot,
      ...Array.from({ length: 161 }, (_, i) => lo + ((hi - lo) * i) / 160),
    ]),
  ].sort((a, b) => a - b)
  const h = spot * 0.001
  const money = (x) =>
    (x < 0 ? '-$' : '$') +
    Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: 2 })
  const details = legs.map(([t, q, k, p]) => [
    t,
    q,
    k,
    p,
    price(t, spot, k, rate / 100, vol / 100, days),
    100 * q * (price(t, spot, k, rate / 100, vol / 100, days) - p),
  ])
  return {
    stats: [
      ['Model P&L', money(now(spot))],
      ['Expiry best', slope > 0 ? 'Unbounded' : money(Math.max(...knots))],
      ['Expiry worst', slope < 0 ? 'Unbounded' : money(Math.min(...knots))],
      ['Net delta', ((now(spot + h) - now(spot - h)) / (2 * h)).toFixed(2)],
    ],
    labels: ['Spot ($)', 'At expiry', 'After shock', 'Today'],
    rows: grid.map((x) => [x, end(x), scenario(x), now(x)]),
    caption: 'P&L in USD · 100 units per contract',
    note:
      'Break-even levels at expiry: ' +
      (roots.map(money).join(' / ') || 'No isolated positive crossing') +
      '. At the current spot, the time and volatility shock gives ' +
      money(scenario(spot)) +
      ' P&L.',
    heads: [
      'Side',
      'Contracts',
      'Strike',
      'Paid / received',
      'Fair value',
      'Model P&L',
    ],
    details,
  }
}
