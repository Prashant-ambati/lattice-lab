import test from 'node:test'
import assert from 'node:assert/strict'
import { run, parsePrices, parseProject } from './core.mjs'
import { initial, presets } from './engine.mjs'
import { readFileSync } from 'node:fs'
const id = new URL('.', import.meta.url).pathname.split('/').at(-2)
const sample = initial.legs
  ? []
  : parsePrices(readFileSync('prices.csv', 'utf8'))
test('Project file round-trip preserves calculations', () => {
  for (const state of Object.values(presets)) {
    const csv = sample.length
      ? ['Date,Price', ...sample.map((x) => x.join(','))].join('\n')
      : null
    const project = parseProject(
      JSON.stringify({
        app: id,
        state,
        format: 1,
        csv,
        custom: csv ? 'local.csv' : '',
      }),
      id,
      sample,
    )
    assert.deepEqual(run(project.state, project.data), run(state, sample))
  }
  assert.throws(() => parseProject('{"format":1,"app":"wrong"}', id, sample))
})
test('Reject missing months, bad calendar dates, negative prices and invalid settings', () => {
  const series = Array.from(
    { length: 36 },
    (_, i) =>
      new Date(Date.UTC(2000, i, 1)).toISOString().slice(0, 10) + ',100',
  )
  const raw = 'Date,Price\n' + series.join('\n')
  assert.equal(parsePrices(raw).length, 36)
  for (const invalid of [
    raw.replace('2000-01-01', '2000-01-32'),
    raw.replace('2000-02-01', '2000-03-01'),
    raw.replace(',100', ',-2'),
  ])
    assert.throws(() => parsePrices(invalid))
  assert.throws(() => run({ values: initial.values.map(() => null) }, sample))
})
import { price } from './engine.mjs'
test('Put-call parity and exact spread bounds', () => {
  const args = [102, 95, 0.05, 0.27, 90]
  assert.ok(
    Math.abs(
      price('Call', ...args) -
        price('Put', ...args) -
        102 +
        95 * Math.exp((-0.05 * 90) / 365),
    ) < 1e-9,
  )
  const result = run(initial)
  assert.equal(result.stats[1][1], '$900')
  assert.equal(result.stats[2][1], '-$600')
  assert.ok(result.note.includes('$101'))
  assert.equal(
    run({ values: initial.values, legs: [['Call', -1, 100, 10]] }).stats[2][1],
    'Unbounded',
  )
})
test('Expiry shock collapses to intrinsic for all strikes', () => {
  const result = run({ ...initial, values: [100, 90, 28, 4, 90, 10] })
  assert.ok(result.rows.every((r) => r[1] === r[2]))
})
