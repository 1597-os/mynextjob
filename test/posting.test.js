import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPosting } from '../src/posting.js';
const url = 'https://job-boards.greenhouse.io/acme/jobs/123';
const row = { id: 123, title: 'Test role', content: '<p>Measure latency. test@example.org</p>' };

test('rebuilds a canonical API path and returns a reusable listing', async () => {
  const job = await readPosting({url}, async (path, options) => {
    assert.equal(path, 'https://boards-api.greenhouse.io/v1/boards/acme/jobs/123');
    assert.equal(options.redirect, 'manual');
    return Response.json(row);
  });
  assert.equal(job.status, 'retrieved');
  assert.equal(job.listing.text, 'Measure latency. [email removed]');
  assert.equal(job.truncated, false);
});

test('never follows arbitrary links and checks the returned job identity', async () => {
  let n = 0;
  const fetcher = async () => { n++; return Response.json({...row, id:456}); };
  for (const link of [url+'?x=1', url+'/..', 'https://example.org', url+'\n']) {
    assert.equal((await readPosting({url:link}, fetcher)).status, 'invalid_link');
  }
  assert.equal(n, 0);
  assert.equal((await readPosting({url}, fetcher)).status, 'unconfirmed');
  assert.equal((await readPosting({url}, async () => new Response('', {status:404}))).status, 'unavailable');
});
