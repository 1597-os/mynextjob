import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exploreCompanies } from '../src/companies.js';

const date = '2026-01-01';
const now = new Date('2026-01-09');
const signal = { company: 'Example', url: 'https://example.org/log', date, text: 'We reduced tail latency.' };
const review = signals => exploreCompanies({ signals, resume: 'I measured tail latency.', criteria: ['tail latency', 'Go'] }, now);
test('connects a dated company signal to work evidence without inventing an opening', () => {
  const { companies } = review([{ ...signal, company: 'Other', text: 'New team' }, signal, { ...signal, url: signal.url + '#top' }]);
  assert.equal(companies[0].company, 'Example');
  assert.equal(companies[0].vacancy, 'unverified');
  assert.equal(companies[0].sources.length, 1);
  assert.equal(companies[0].sources[0].ageDays, 8);
  assert.equal(companies[0].overlap[0].quote, 'I measured tail latency.');
  assert.equal(companies[1].overlap.length, 0);
});
test('rejects misleading or invalid sources and publication dates', () => {
  const result = review([{...signal, date:'2024-02-31'}, {...signal, date:'2030-01-01'}, {...signal, url:'file:///etc'}]);
  assert.equal(result.skipped.length, 3);
  assert.deepEqual(result.companies, []);
});
