import { tree, analytic } from './model.mjs'
import assert from 'node:assert/strict'
const args = [100, 100, 0.05, 0.2, 1]
assert.ok(Math.abs(analytic(...args) - 5.573526) < 0.0001)
assert.ok(Math.abs(tree(...args, 420) - analytic(...args)) < 0.006)
assert.ok(Math.abs(tree(...args, 420, true) - 6.0904) < 0.005)
args[2] = 0
assert.ok(Math.abs(tree(...args, 100, true) - tree(...args, 100)) < 1e-9)
