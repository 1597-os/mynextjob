import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boardPattern, fetchBoard, listing, searchBoards } from '../src/boards.js';

const greenhouse = (id, title, content = 'Build tools for payments.') => ({
  id,
  title,
  content,
  location: { name: 'Remote' },
  absolute_url: `https://jobs.example.org/roles/${id}`,
});

function lever(id, text, descriptionPlain = 'Build tools for payments.') {
  const hostedUrl = `https://jobs.lever.co/example/${id}`;
  return { id, text, descriptionPlain, hostedUrl, applyUrl: `${hostedUrl}/apply` };
}

test('uses only explicit official API requests and returns source quotes and safe links', async () => {
  const requested = [];
  const { results, diagnostics } = await searchBoards({
    boards: ['greenhouse:example', 'lever:example', 'greenhouse:example'],
    keywords: ['payments', 'C++'],
  }, async (url, options) => {
    requested.push(url);
    assert.equal(options.method, 'GET');
    assert.equal(options.redirect, 'manual');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.headers.accept, 'application/json');

    if (url.includes('greenhouse')) {
      return Response.json({ jobs: [
        greenhouse(1, 'Engineer', '&lt;p&gt;Build payments &amp;amp; reporting with C++.&lt;/p&gt;'),
        greenhouse(2, 'Analyst', '<p>Overpayments are uncommon.</p>'),
      ] });
    }
    return Response.json([
      { ...lever('a', 'Engineer', 'Build reporting.'), lists: [{ content: '<li>Design payments workflows.</li>' }] },
      { ...lever('b', 'Analyst'), applyUrl: 'https://jobs.lever.co.evil.example/example/b/apply' },
      { ...lever('c', 'Analyst'), applyUrl: 'https://user@jobs.lever.co/example/c/apply' },
    ]);
  });
  assert.deepEqual(requested, [
    'https://boards-api.greenhouse.io/v1/boards/example/jobs?content=true',
    'https://api.lever.co/v0/postings/example?mode=json&limit=101',
  ]);
  assert.deepEqual(results.map(({ url, applyUrl, quotes }) => [url, applyUrl, quotes[0].quote]), [
    ['https://job-boards.greenhouse.io/example/jobs/1', 'https://job-boards.greenhouse.io/example/jobs/1',
      'Build payments & reporting with C++.'],
    ['https://jobs.lever.co/example/a', 'https://jobs.lever.co/example/a/apply', 'Design payments workflows.'],
  ]);
  assert.deepEqual(diagnostics.map(({ status, scanned, skipped, matched, returned }) =>
    [status, scanned, skipped, matched, returned]), [
    ['ok', 2, 0, 1, 1],
    ['ok', 3, 2, 1, 1],
  ]);
});

test('prefers title phrase hits within a score and interleaves boards on exact ties', async () => {
  const searches = {
    boards: ['greenhouse:example', 'lever:example'],
    keywords: ['payments', 'software engineer'],
  };
  const { results } = await searchBoards(searches, async url => Response.json(
    url.includes('greenhouse') ? { jobs: [
      greenhouse(1, 'Account Executive'),
      greenhouse(2, 'Payments Analyst'),
      greenhouse(3, 'Payments Specialist'),
      greenhouse(4, 'Platform Role', 'A software engineer helps improve payments.'),
      greenhouse(5, 'Sales Associate'),
    ] } : [
      lever('a', 'Payments Operations'),
      lever('b', 'Payments Manager'),
      lever('c', 'Marketing Associate'),
    ],
  ));
  assert.deepEqual(results.map(({ title, score }) => [title, score]), [
    ['Platform Role', 2],
    ['Payments Analyst', 1],
    ['Payments Operations', 1],
    ['Payments Specialist', 1],
    ['Payments Manager', 1],
    ['Account Executive', 1],
    ['Marketing Associate', 1],
    ['Sales Associate', 1],
  ]);
  assert.deepEqual(results[1].quotes, [{ keyword: 'payments', field: 'title', quote: 'Payments Analyst' }]);
});

test('validates board identifiers and exported fetch URLs before any request', async () => {
  const neverFetch = () => assert.fail('Unexpected request');
  assert.ok(boardPattern.test('lever:example'));
  assert.equal(listing(lever('a', 'Analyst'), 'lever', 'example').title, 'Analyst');
  for (const board of ['https://example.org', 'greenhouse:../example', 'lever:example?mode=json', 'lever:a\n']) {
    await assert.rejects(searchBoards({ boards: ['lever:example', board] }, neverFetch), TypeError);
  }
  await assert.rejects(searchBoards({ boards: Array(6).fill('lever:example') }, neverFetch), TypeError);
  await assert.rejects(fetchBoard('https://api.lever.co.evil.example/v0/postings/example', neverFetch), TypeError);
  assert.deepEqual(await searchBoards({ boards: [] }, neverFetch), { results: [], diagnostics: [] });
  const detail = 'https://boards-api.greenhouse.io/v1/boards/example/jobs/1';
  assert.deepEqual(await fetchBoard(detail, async url => {
    assert.equal(url, detail);
    return Response.json({ id: 1 });
  }), { id: 1 });
});

test('isolates redirect, HTTP, schema, body size and streamed byte failures', async () => {
  const chunk = new Uint8Array(4 * 1024 * 1024);
  let cancelled = false;
  const responses = {
    a: Response.redirect('https://example.org/other'),
    b: new Response(null, { status: 404 }),
    c: Response.json({ unexpected: [] }),
    d: new Response(null, { headers: { 'content-type': 'application/json', 'content-length': String(13 * 1024 * 1024) } }),
    e: new Response(new ReadableStream({
      pull(controller) { controller.enqueue(chunk); },
      cancel() { cancelled = true; },
    }), { headers: { 'content-type': 'application/json' } }),
  };
  const { results, diagnostics } = await searchBoards({
    boards: Object.keys(responses).map(slug => `lever:${slug}`),
  }, async url => responses[new URL(url).pathname.split('/').at(-1)]);
  assert.deepEqual(results, []);
  assert.deepEqual(diagnostics.map(({ status, httpStatus }) => [status, httpStatus]), [
    ['redirect', undefined], ['http_error', 404], ['invalid_response', undefined],
    ['too_large', undefined], ['too_large', undefined],
  ]);
  assert.equal(cancelled, true);
});

test('times out a stalled request and preserves the other board result', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let stalledSignal;
  const pending = searchBoards({ boards: ['lever:stalled', 'greenhouse:example'] }, (url, { signal }) => {
    if (!url.includes('stalled')) return Response.json({ jobs: [greenhouse(1, 'Analyst')] });
    stalledSignal = signal;
    return new Promise(() => {});
  });
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(12000);
  const { diagnostics } = await pending;
  assert.equal(stalledSignal.aborted, true);
  assert.equal(diagnostics[0].status, 'timeout');
  assert.equal(diagnostics[1].status, 'ok');
  assert.equal(diagnostics[1].returned, 1);
});

test('caps result count and reports a truncated scan and return', async () => {
  const { results, diagnostics } = await searchBoards({ boards: ['lever:example'] },
    async () => Response.json(Array.from({ length: 101 }, (_, id) => lever(String(id), 'Analyst'))));
  assert.equal(results.length, 20);
  assert.equal(results[0].score, 0);
  assert.equal(results[0].quotes[0].quote, 'Build tools for payments.');
  assert.deepEqual(diagnostics[0], {
    board: 'lever:example', status: 'ok', scanned: 100, skipped: 0, matched: 100, returned: 20, truncated: true,
  });
});

test('checks public Greenhouse and Lever shapes without saving posting data', {
  skip: process.env.BOARDS_LIVE_TEST !== '1',
}, async () => {
  const keywords = ['backend engineer', 'software engineer', 'payments'];
  for (const board of ['greenhouse:stripe', 'lever:zoox']) {
    const { results, diagnostics: [source] } = await searchBoards({ boards: [board], keywords });
    assert.equal(source.status, 'ok', board);
    assert.ok(source.scanned > source.skipped, board);
    assert.ok(results.length > 0, board);
    assert.ok(results.every(job => job.url.startsWith('https://') && job.applyUrl.startsWith('https://')
      && job.quotes.length > 0), board);
  }
});

test('role-specific language outranks repeated employer boilerplate without hiding it', async () => {
  const jobs = Array.from({ length: 6 }, (_, i) => greenhouse(i + 1, 'Analyst', 'Our company builds payment tools.'));
  jobs.push(greenhouse(7, 'Engineer', 'You will own payment settlement.'));
  const { results } = await searchBoards({ boards: ['greenhouse:example'], keywords: ['payment'] },
    async () => Response.json({ jobs }));
  assert.equal(results[0].title, 'Engineer');
  assert.equal(results.length, 7);
  assert.equal(results[1].quotes[0].sharedWording, true);
});
