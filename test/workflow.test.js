import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import pkg from '../package.json' with { type: 'json' };

const env = { ...process.env };
delete env.MYNEXTJOB_DATA_DIR;
const cli = fileURLToPath(new URL('../bin/mynextjob.js', import.meta.url));
const sample = name => readFileSync(new URL('../examples/' + name + '.json', import.meta.url), 'utf8');
function stdio(calls, directory) {
  const frames = [
    { id: 0, method: 'initialize', params: { protocolVersion: '2025-11-25', clientInfo: { name: 'test', version: '1' }, capabilities: {} } },
    { method: 'notifications/initialized' },
    { id: 1, method: 'tools/list' },
    ...calls.map(([name, args], i) => ({ id: i+2, method: 'tools/call', params: { name, arguments: args } })),
  ];
  const input = frames.map(f => JSON.stringify({ jsonrpc: '2.0', ...f })).join('\n') + '\n';
  const result = spawnSync(process.execPath, [cli, 'mcp'], {
    cwd: tmpdir(),
    env: directory ? { ...env, MYNEXTJOB_DATA_DIR: directory } : env,
    input, encoding: 'utf8', timeout: 20000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout.trim().split('\n').map(x => JSON.parse(x));
}
const read = response => JSON.parse(response.result.content[0].text);
test('a clean MCP connection can review work, practice and explore a team without tracking', () => {
  const args = JSON.parse(sample('resume'));
  const [initialize, list, review, practice, teams, rejected] = stdio([
    ['review_resume', args], ['prepare_interview', args], ['explore_companies', JSON.parse(sample('companies'))],
    ['track_application', {}],
  ]);
  assert.deepEqual(initialize.result.serverInfo, { name: pkg.name, version: pkg.version });
  assert.equal(list.result.tools.length, 8);
  assert.equal(read(review).evidence[1].resumeQuote, null);
  assert.equal(read(practice).drills[1].type, 'scenario');
  assert.equal(read(teams).companies[0].vacancy, 'unverified');
  assert.equal(rejected.error.code, -32602);
});
test('a tracker record survives a new client session, an invalid stage cannot replace it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mynextjob-'));
  try {
    const saved = { company:'Example', role:'Engineer', stage:'saved' };
    const [, list, ok, bad] = stdio([['track_application', saved], ['track_application', {...saved, stage:'spam'}]], dir);
    assert.equal(list.result.tools.length, 10);
    assert.equal(read(ok).stage, 'saved');
    assert.equal(bad.result.isError, true);
    assert.equal(read(stdio([['list_applications']], dir)[2])[0].company, 'Example');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('CLI runs a resume review and rejects a malformed input without echoing it', () => {
  const run = input => spawnSync(process.execPath, [cli, 'review_resume'], { input, encoding:'utf8', env });
  assert.equal(JSON.parse(run(sample('resume')).stdout).evidence.length, 2);
  const bad = run('invalid-secret-input');
  assert.equal(bad.status, 1);
  assert.doesNotMatch(bad.stderr, /invalid-secret-input/);
});

test('live MCP discovery to posting, evidence, practice and project', {
  skip: process.env.BOARDS_LIVE_TEST !== '1',
}, () => {
  const query = JSON.parse(sample('search'));
  const search = read(stdio([['search_boards', query]])[2]);
  for (const board of query.boards) {
    const link = search.results.find(job => job.board === board)?.url;
    assert.ok(link, 'No result on ' + board);
    const posting = read(stdio([['get_board_job', { url: link }]])[2]);
    assert.equal(posting.status, 'retrieved', board);
    const input = { ...JSON.parse(sample('resume')), listing: posting.listing, criteria: ['software engineer', 'Go'] };
    const [, , review, practice, project, terms] = stdio([
      ['review_resume', input], ['prepare_interview', input],
      ['plan_project', { listing: input.listing, goal: 'software engineer' }],
      ['check_work_location', { text: input.listing.text, ...(posting.location && { location: posting.location }) }],
    ]);
    assert.equal(read(review).evidence.length, 2);
    assert.ok(Array.isArray(read(practice).drills));
    assert.equal(read(project).status, 'proposal_only');
    assert.equal(typeof read(terms).worldwide, 'boolean');
  }
});
