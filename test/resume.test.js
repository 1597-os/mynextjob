import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prepareInterview, reviewResume } from '../src/resume.js';

const input = {
  resume: 'Built a stock dashboard using SQL. Wrote inventory training guides. No forecasting experience.',
  listing: {
    title: 'Inventory Analyst',
    text: 'Use SQL to investigate stock discrepancies. Produce demand forecasts. Travel is not required.',
  },
  criteria: ['SQL', 'demand forecasts | forecasting', 'training guides', 'travel'],
};

test('reviews both sources independently and asks about each missing quote', () => {
  const review = reviewResume(input);
  assert.equal(review.title, input.listing.title);
  assert.deepEqual(review.evidence, [
    { criterion: 'SQL', listingQuote: 'Use SQL to investigate stock discrepancies.', resumeQuote: 'Built a stock dashboard using SQL.' },
    { criterion: 'demand forecasts | forecasting', listingQuote: 'Produce demand forecasts.', resumeQuote: null },
    { criterion: 'training guides', listingQuote: null, resumeQuote: 'Wrote inventory training guides.' },
    { criterion: 'travel', listingQuote: null, resumeQuote: null },
  ]);
  assert.deepEqual(review.questions.map(({ criterion, source }) => [criterion, source]), [
    ['demand forecasts | forecasting', 'resume'],
    ['training guides', 'listing'],
    ['travel', 'listing'],
    ['travel', 'resume'],
  ]);
  assert.ok(review.questions.every(({ question }) => question.endsWith('?')));
});

test('uses paired quotes for experience drills and listing quotes for hypothetical drills', () => {
  const { drills, ...review } = prepareInterview(input);
  assert.deepEqual(review, reviewResume(input));
  assert.deepEqual(drills.map(({ type, prompt, steps, ...entry }) => ({ type, ...entry })), [
    { type: 'experience', ...review.evidence[0] },
    { type: 'scenario', ...review.evidence[1] },
  ]);
  assert.match(drills[0].prompt, /^If /);
  assert.match(drills[1].prompt, /hypothetical/);
  assert.ok(drills.every(({ steps }) => steps.length >= 2));
});

test('allows empty sources and criteria and uses the title only as a label', () => {
  const empty = { resume: '', listing: { title: 'SQL Analyst', text: '' }, criteria: [] };
  assert.deepEqual(prepareInterview(empty), { title: 'SQL Analyst', evidence: [], questions: [], drills: [] });
  const { evidence, drills } = prepareInterview({ ...empty, criteria: ['SQL'] });
  assert.deepEqual(evidence, [{ criterion: 'SQL', listingQuote: null, resumeQuote: null }]);
  assert.deepEqual(drills, []);
});

test('rejects nontext sources and invalid criteria', () => {
  assert.throws(() => reviewResume({ ...input, resume: {} }), TypeError);
  assert.throws(() => prepareInterview({ ...input, criteria: [' '] }), TypeError);
});
