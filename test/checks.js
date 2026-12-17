import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { callTool, tools } from '../src/tools.js';

const [compareTool, projectTool] = tools;
const first = {
  title: 'Workshop data assistant',
  text: 'Build SQL dashboards.\nRun hands-on training. Weekend shifts are required.',
};
const second = {
  title: 'Museum data assistant',
  text: 'Build reporting dashboards. Weekend shifts are not required.',
};
const comparison = {
  listings: [second, first],
  criteria: ['SQL dashboards | reporting dashboards', 'hands-on training'],
  exclusions: ['weekend shifts'],
};

function result(tool, args) {
  const response = callTool(tool, args);
  assert.equal(response.isError, undefined);
  return JSON.parse(response.content[0].text);
}

test('ranks coverage and quotes matching criteria and separate cautions', () => {
  const { results: [top, next] } = result(compareTool, comparison);
  assert.equal(top.listingNumber, 2);
  assert.equal(top.score, 1);
  assert.deepEqual(top.coverage.map(item => item.quote), ['Build SQL dashboards.', 'Run hands-on training.']);
  assert.deepEqual(top.cautions, [{ criterion: 'weekend shifts', quote: 'Weekend shifts are required.' }]);
  assert.deepEqual(next.coverage, [{
    criterion: 'SQL dashboards | reporting dashboards',
    quote: 'Build reporting dashboards.',
  }]);
  assert.equal(next.score, 0.5);
  assert.deepEqual(next.missing, ['hands-on training']);
  assert.deepEqual(next.cautions, []);
});

test('keeps equal scores in input order and counts repeated criteria once', () => {
  const { results } = result(compareTool, {
    listings: [second, first],
    criteria: ['dashboards', ' Dashboards ', 'documentation'],
    exclusions: ['weekend shifts'],
  });
  assert.deepEqual(results.map(item => [item.listingNumber, item.score]), [[1, 0.5], [2, 0.5]]);
});

test('requires all words in at least one alternative and keeps the original quotation', () => {
  const listing = { title: 'Field assistant', text: 'Maintain a station.\nReport local weather.\nRecord sightings of birds.' };
  const { results: [item] } = result(compareTool, {
    listings: [listing],
    criteria: ['maintain weather station', 'track wildlife | birds sightings'],
  });
  assert.deepEqual(item.coverage.map(entry => entry.quote), ['Record sightings of birds.']);
  assert.deepEqual(item.missing, ['maintain weather station']);
});

test('selects a project by goal and includes separate user evidence and a concrete check', () => {
  const listing = {
    title: 'Workshop analyst',
    text: 'Run hands-on training.\n- Build SQL dashboards for workshop attendance.',
  };
  const plan = result(projectTool, {
    listing,
    goal: 'SQL dashboards',
    evidence: 'I built SQL reports for an imaginary workshop.',
    skills: ['SQL', 'Illustration'],
  });

  assert.equal(plan.requirementQuote, '- Build SQL dashboards for workshop attendance.');
  assert.deepEqual(plan.candidateEvidence, ['I built SQL reports for an imaginary workshop.']);
  assert.deepEqual(plan.requirementSkills, ['SQL']);
  assert.deepEqual(plan.otherListedSkills, ['Illustration']);
  assert.equal(plan.artifact, 'Metric analysis notebook');
  assert.match(plan.syntheticStart, /fixture/);
  assert.match(plan.validation, /hand-calculated/);
  assert.equal(plan.status, 'proposal_only');
});

test('falls back to a generic sample and asks for a requirement when given only a heading', () => {
  const plan = result(projectTool, { listing: { title: 'Workshop assistant', text: 'Responsibilities:' } });
  assert.equal(plan.requirementQuote, null);
  assert.deepEqual(plan.candidateEvidence, []);
  assert.equal(plan.artifact, 'Worked decision memo');
  assert.match(plan.questions[0], /exact requirement/);
});

test('rejects invalid inputs with a tool error', () => {
  for (const args of [
    undefined,
    { ...comparison, criteria: [] },
    { ...comparison, criteria: ['  '] },
    { ...comparison, listings: [{ title: 'Example', text: 'x'.repeat(12001) }] },
    { ...comparison, listings: [{ ...first, url: 'https://example.invalid' }] },
  ]) {
    assert.equal(callTool(compareTool, args).isError, true);
  }
  assert.equal(callTool(projectTool, { listing: first, skills: ['SQL', null] }).isError, true);
});

const serverPath = fileURLToPath(new URL('../src/server.js', import.meta.url));

function exchange(frames) {
  const wire = frames.map(frame => typeof frame === 'string' ? frame : JSON.stringify({
    jsonrpc: '2.0', ...frame,
  })).join('\n') + '\n';
  const run = spawnSync(process.execPath, [serverPath], { input: wire, encoding: 'utf8', timeout: 5000 });
  assert.equal(run.error, undefined);
  assert.equal(run.stderr, '');
  assert.equal(run.status, 0);
  return run.stdout.trim().split('\n').map(line => JSON.parse(line));
}

const init = {
  id: 'init',
  method: 'initialize',
  params: {
    protocolVersion: '2025-11-25',
    capabilities: {},
    clientInfo: { name: 'synthetic-client', version: '1.0.0' },
  },
};
const initialized = { method: 'notifications/initialized' };

test('serves comparison and planning over stdio and exits when stdin closes', () => {
  const responses = exchange([
    init,
    initialized,
    { id: 1, method: 'ping' },
    { id: 2, method: 'tools/list' },
    { id: 3, method: 'tools/call', params: { name: compareTool.name, arguments: comparison } },
    { id: 4, method: 'tools/call', params: { name: projectTool.name, arguments: { listing: first } } },
  ]);
  assert.deepEqual(responses.map(message => message.id), ['init', 1, 2, 3, 4]);
  assert.ok(responses.every(message => message.jsonrpc === '2.0'));
  assert.equal(responses[0].result.protocolVersion, '2025-11-25');
  assert.deepEqual(responses[0].result.capabilities, { tools: {} });
  assert.deepEqual(responses[1].result, {});
  assert.deepEqual(responses[2].result.tools, tools);
  assert.equal(JSON.parse(responses[3].result.content[0].text).results[0].title, first.title);
  assert.equal(JSON.parse(responses[4].result.content[0].text).artifact, 'Metric analysis notebook');
});

test('negotiates an older version and handles protocol errors without stopping', () => {
  const responses = exchange([
    '{bad json',
    { id: 1, method: 'tools/list' },
    { ...init, params: { ...init.params, protocolVersion: '2025-06-18' } },
    initialized,
    { id: 2, method: 'tools/call', params: { name: 'unknown' } },
    { id: 3, method: 'tools/call', params: { name: projectTool.name, arguments: {} } },
    { method: 'notifications/cancelled', params: { requestId: 3 } },
    { id: 4, method: 'unknown' },
  ]);
  assert.deepEqual(responses.map(message => message.id), [null, 1, 'init', 2, 3, 4]);
  assert.equal(responses[0].error.code, -32700);
  assert.equal(responses[1].error.code, -32002);
  assert.equal(responses[2].result.protocolVersion, '2025-06-18');
  assert.equal(responses[3].error.code, -32602);
  assert.equal(responses[4].result.isError, true);
  assert.equal(responses[5].error.code, -32601);
});

test('location tool distinguishes conditional sponsorship and worldwide work through MCP', () => {
  const check = (id, text) => ({ id, method:'tools/call', params:{name:'check_work_location',arguments:{text,location:'Remote'}} });
  const [,a,b] = exchange([init,initialized,check(5,'Visa sponsorship may be available for qualified candidates.'),check(6,'You can work from anywhere in the world.')]);
  const first = JSON.parse(a.result.content[0].text);
  assert.equal(first.visa,'conditional');
  assert.equal(first.worldwide,false);
  assert.equal(JSON.parse(b.result.content[0].text).worldwide,true);
});

const locationRegressions = [
  {
    name: 'global hiring for an on-site role does not imply worldwide remote work',
    args: { text: 'We are hiring globally for an on-site role.', location: 'On-site' },
    field: 'worldwide',
    expected: false,
  },
  {
    name: 'a country-only hiring limit overrides worldwide remote wording',
    args: { text: 'You can work from anywhere in the world. We hire only in France.', location: 'Remote' },
    field: 'worldwide',
    expected: false,
  },
  {
    name: 'H-1B transfer-only sponsorship is conditional',
    args: { text: 'Visa sponsorship available only for H-1B transfers.' },
    field: 'visa',
    expected: 'conditional',
  },
  {
    name: 'sponsorship requiring an existing work visa is conditional',
    args: { text: 'Visa sponsorship: available only for candidates who already hold a work visa.' },
    field: 'visa',
    expected: 'conditional',
  },
];

for (const { name, args, field, expected } of locationRegressions) {
  test(name, () => {
    const [, response] = exchange([
      init,
      initialized,
      { id: 1, method: 'tools/call', params: { name: 'check_work_location', arguments: args } },
    ]);
    const result = JSON.parse(response.result.content[0].text);
    assert.equal(result[field], expected);
  });
}
