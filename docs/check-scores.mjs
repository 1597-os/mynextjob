import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const cases = JSON.parse(readFileSync(new URL('./scores.json', import.meta.url)));
assert.equal(cases.length, 10);
assert.equal(new Set(cases.map(c => c.role)).size, 10);

function count(value) {
  if (typeof value === 'number') {
    assert.ok(Number.isInteger(value) && value >= 0 && value <= 10);
    return value;
  }
  const pairs = value.split(' ');
  assert.equal(pairs.length, 10);
  assert.ok(pairs.every(pair => /^[01]{2}$/.test(pair)));
  return pairs.filter(pair => pair === '11').length;
}

const rows = cases.map(({ role, ...tests }) => ({
  role, ...Object.fromEntries(Object.entries(tests).map(([k, v]) => [k, count(v)]))
}));
console.table(rows);
for (const key of ['replay', 'full', 'excerpts', 'prior', 'international']) {
  const scores = rows.map(row => row[key]);
  console.log(key, scores.reduce((a, b) => a + b, 0), 'of 100 slots,',
    scores.filter(n => n === 10).length, 'of 10 complete lists');
}
