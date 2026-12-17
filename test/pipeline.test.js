import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { listApplications, trackApplication } from '../src/pipeline.js';

const envKey = 'MYNEXTJOB_DATA_DIR';
const fixture = { company: 'Example Workshop', role: 'Sample Analyst', stage: 'saved' };

function useDirectory(t) {
  const previous = process.env[envKey];
  const root = mkdtempSync(join(tmpdir(), 'mynextjob-pipeline-'));
  const directory = join(root, 'applications');
  process.env[envKey] = directory;
  t.after(() => {
    if (previous === undefined) delete process.env[envKey];
    else process.env[envKey] = previous;
    rmSync(root, { recursive: true, force: true });
  });
  return directory;
}

test('requires an absolute opt-in path and leaves an unused store absent', (t) => {
  const directory = useDirectory(t);
  delete process.env[envKey];
  assert.throws(() => trackApplication(fixture), /disabled/);
  assert.throws(() => listApplications({}), /disabled/);

  for (const relative of ['data', '../data']) {
    process.env[envKey] = relative;
    assert.throws(() => trackApplication(fixture), /absolute path/);
    assert.throws(() => listApplications({}), /absolute path/);
  }

  process.env[envKey] = directory;
  assert.deepEqual(listApplications({}), []);
  assert.equal(existsSync(directory), false);
});

test('persists a single record per case-insensitive company and role with private permissions', (t) => {
  const directory = useDirectory(t);
  const first = trackApplication({
    ...fixture,
    company: ' Example Workshop ',
    note: ' Review the fictional brief ',
    followUp: '2028-02-29',
  });
  assert.deepEqual(first, {
    ...fixture,
    note: 'Review the fictional brief',
    followUp: '2028-02-29',
    updatedOn: first.updatedOn,
  });
  assert.match(first.updatedOn, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(listApplications({}), [first]);

  const next = trackApplication({ ...fixture, company: 'example workshop', stage: 'interview' });
  assert.deepEqual(next, {
    ...fixture, company: 'example workshop', stage: 'interview', updatedOn: next.updatedOn,
  });
  assert.deepEqual(listApplications({}), [next]);
  const files = readdirSync(directory);
  assert.equal(files.length, 1);
  assert.match(files[0], /^[a-f0-9]{64}\.json$/);
  assert.equal(statSync(directory).mode & 0o777, 0o700);
  assert.equal(statSync(join(directory, files[0])).mode & 0o777, 0o600);

  for (const stage of ['applied', 'offer', 'closed']) {
    assert.equal(trackApplication({ ...fixture, stage }).stage, stage);
  }
});

test('validates fields and calendar dates before writing', (t) => {
  const directory = useDirectory(t);
  for (const fields of [
    { company: '  ' },
    { role: null },
    { role: 'x'.repeat(201) },
    { stage: 'pending' },
    { note: [] },
    { note: 'x'.repeat(2001) },
    { followUp: '2027-02-29' },
    { followUp: '2028-02-30' },
    { followUp: '2028-13-01' },
    { followUp: '2028-2-09' },
    { followUp: '2028-02-09T00:00:00Z' },
    { path: '/ignored' },
  ]) {
    assert.throws(() => trackApplication({ ...fixture, ...fields }), TypeError);
  }
  assert.throws(() => trackApplication(null), TypeError);
  assert.throws(() => listApplications({ path: '/ignored' }), TypeError);
  assert.throws(() => listApplications([]), TypeError);
  assert.equal(existsSync(directory), false);
});

test('rejects an exposed directory, directory symlink and record symlink', (t) => {
  const directory = useDirectory(t);
  mkdirSync(directory, { mode: 0o755 });
  chmodSync(directory, 0o755);
  assert.throws(() => trackApplication(fixture), /private/);
  assert.throws(() => listApplications({}), /private/);

  const link = join(directory, 'linked');
  symlinkSync(directory, link);
  process.env[envKey] = link + '/';
  assert.throws(() => trackApplication(fixture), /private/);
  assert.throws(() => listApplications({}), /private/);

  process.env[envKey] = directory;
  chmodSync(directory, 0o700);
  trackApplication(fixture);
  const [record] = readdirSync(directory).filter((name) => name.endsWith('.json'));
  const recordPath = join(directory, record);
  chmodSync(recordPath, 0o644);
  assert.throws(() => listApplications({}), /Could not read/);
  rmSync(recordPath);
  symlinkSync(recordPath, recordPath);
  assert.throws(() => listApplications({}), /Could not read/);
});

test('keeps distinct records saved by separate processes', async (t) => {
  useDirectory(t);
  const moduleUrl = new URL('../src/pipeline.js', import.meta.url).href;
  const command = `
    import { trackApplication } from ${JSON.stringify(moduleUrl)};
    trackApplication({ ...${JSON.stringify(fixture)}, role: process.argv[1] });
  `;
  const run = promisify(execFile);
  await Promise.all([
    run(process.execPath, ['--input-type=module', '-e', command, 'Sample Writer']),
    run(process.execPath, ['--input-type=module', '-e', command, 'Sample Researcher']),
  ]);
  assert.deepEqual(listApplications({}).map(({ role }) => role).sort(), ['Sample Researcher', 'Sample Writer']);
});
