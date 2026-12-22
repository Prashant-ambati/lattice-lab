import test from 'node:test'
import assert from 'node:assert/strict'
import { pde, study, defaults } from './study.mjs'
import { tree, analytic } from './model.mjs'
test('Both methods converge on the benchmark', () => {
  const rows = study(defaults)
  assert.ok(Math.abs(rows.at(-1)[4]) < 0.008)
  assert.ok(Math.abs(rows.at(-1)[5]) < 0.005)
  assert.ok(Math.abs(rows.at(-1)[4]) < Math.abs(rows[0][4]))
})
test('Exercise obstacle, dominance and European accuracy across regimes', () => {
  for (const S of [70, 100, 130])
    for (const v of [0.12, 0.55])
      for (const T of [0.25, 1.5]) {
        const a = [S, 100, 0.04, v, T]
        const us = pde(...a, 128),
          eu = pde(...a, 128, false)
        assert.ok(us >= 100 - S && us <= 100 && us >= eu - 1e-7)
        assert.ok(Math.abs(eu - analytic(...a)) < 0.09)
        assert.ok(Math.abs(us - tree(...a, 800, true)) < 0.1)
      }
})
test('CRR rejects arbitrage and scales with currency', () => {
  assert.throws(() => tree(100, 100, 2, 0.01, 1, 1))
  const price = (k) => tree(80 * k, 100 * k, 0.03, 0.3, 1, 180, true)
  assert.ok(Math.abs(price(3) - 3 * price(1)) < 1e-9)
})
