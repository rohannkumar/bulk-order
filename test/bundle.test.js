import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initialState, setQuantity, selectedCount, reviewLines, totals, restore } from '../src/bundle.js'

const catalog = JSON.parse(readFileSync(new URL('../src/data/catalog.json', import.meta.url)))
const empty = { ...initialState(catalog), quantities: {} }

test('variants keep separate quantities and separate review lines', () => {
  let s = setQuantity(catalog, empty, 'cam-v4', 'white', 2)
  s = setQuantity(catalog, s, 'cam-v4', 'black', 1)
  assert.deepEqual(reviewLines(catalog, s).map((l) => [l.key, l.quantity]), [['cam-v4:white', 2], ['cam-v4:black', 1]])
  assert.equal(selectedCount(catalog, s, 'cameras'), 1)
})

test('quantities never go negative and zero removes the line', () => {
  const s = setQuantity(catalog, setQuantity(catalog, empty, 'doorbell', undefined, 1), 'doorbell', undefined, -1)
  assert.deepEqual(s.quantities, {})
})

test('the hub is added with sensors, locked, and removed with them', () => {
  let s = setQuantity(catalog, empty, 'motion-sensor', undefined, 2)
  assert.equal(s.quantities['sense-hub'], 1)
  assert.equal(setQuantity(catalog, s, 'sense-hub', undefined, 0), s)
  s = setQuantity(catalog, s, 'motion-sensor', undefined, 0)
  assert.deepEqual(s.quantities, {})
})

test('the seeded system matches the design totals', () => {
  const t = totals(catalog, initialState(catalog))
  assert.deepEqual(t, { total: 18789, compareAt: 23881, savings: 5092, monthly: 1919 })
})

test('totals and savings follow quantities', () => {
  const s = setQuantity(catalog, empty, 'cam-v4', 'white', 2)
  const t = totals(catalog, s)
  assert.equal(t.total, 5596)
  assert.equal(t.savings, 1600)
  assert.equal(totals(catalog, empty).total, 0)
})

test('saved state round-trips; bad data falls back safely', () => {
  let s = setQuantity(catalog, empty, 'cam-pan', 'black', 3)
  s = { ...s, openStep: 'sensors', activeVariants: { ...s.activeVariants, 'cam-pan': 'black' } }
  assert.deepEqual(restore(catalog, JSON.stringify(s)), s)
  assert.deepEqual(restore(catalog, 'not json'), initialState(catalog))
  assert.deepEqual(restore(catalog, JSON.stringify({ quantities: { gone: 4, doorbell: -2 } })).quantities, {})
})
