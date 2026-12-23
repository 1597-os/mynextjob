import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pkg from '../package.json' with { type: 'json' };

test('the package exposes mynextjob and the legacy jobs alias', () => {
  assert.equal(pkg.name, 'mynextjob');
  assert.equal(pkg.version, '0.4.1');
  assert.equal(pkg.author, '1597');
  assert.equal(pkg.homepage, 'https://mynextjob.work');
  assert.equal(Object.hasOwn(pkg, 'private'), false);
  assert.deepEqual(pkg.repository, {
    type: 'git',
    url: 'git+https://github.com/1597-os/mynextjob.git',
  });
  assert.deepEqual(pkg.publishConfig, {
    access: 'public',
    registry: 'https://registry.npmjs.org/',
  });
  assert.deepEqual(pkg.bin, {
    mynextjob: './bin/mynextjob.js',
    jobs: './bin/jobs.js',
  });

  for (const entry of Object.values(pkg.bin)) {
    assert.ok(pkg.files.includes(entry.slice(2)), entry);
  }
});

function runCli(entry, args, { cwd = tmpdir(), nodeOptions = [] } = {}) {
  const path = fileURLToPath(new URL(`../bin/${entry}`, import.meta.url));
  const result = spawnSync(process.execPath, [...nodeOptions, path, ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 5000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test('both CLI entry points expose mynextjob help, version and tool schemas', () => {
  for (const entry of ['mynextjob.js', 'jobs.js']) {
    const run = (...args) => runCli(entry, args);

    const help = run();
    assert.match(help, /^mynextjob by 1597 \| https:\/\/mynextjob\.work$/m);
    assert.match(help, /^GitHub: https:\/\/github\.com\/1597-os\/mynextjob$/m);
    assert.match(help, /^If this helps your search, a star on GitHub helps other job seekers find it\.$/m);
    assert.match(help, /claude mcp add --transport stdio mynextjob -- npx -y mynextjob mcp/);
    assert.match(help, /npx -y mynextjob demo/);
    assert.match(help, /npx -y mynextjob shortlist/);
    assert.match(help, /^  mynextjob TOOL --schema$/m);
    const listed = run('--help');
    assert.match(listed, /^GitHub: https:\/\/github\.com\/1597-os\/mynextjob$/m);
    assert.match(listed, /^If this helps your search, a star on GitHub helps other job seekers find it\.$/m);
    assert.match(listed, /^review_resume\s/m);
    assert.equal(run('--version').trim(), pkg.version);
    assert.equal(JSON.parse(run('review_resume', '--schema')).type, 'object');
  }
});

test('the bundled demo and shortlist resolve their examples from another directory', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'mynextjob-cli-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  assert.match(runCli('mynextjob.js', ['demo'], { cwd }), /Compare two fictional roles/);

  const mockFetch = `globalThis.fetch = async url =>
    Response.json(new URL(url).hostname === 'boards-api.greenhouse.io' ? { jobs: [] } : []);`;
  const options = { cwd, nodeOptions: ['--import', `data:text/javascript,${encodeURIComponent(mockFetch)}`] };
  const shortlist = runCli('mynextjob.js', ['shortlist'], options);
  assert.match(shortlist, /^greenhouse:stripe ok /m);
  assert.match(shortlist, /^lever:zoox ok /m);

  writeFileSync(join(cwd, 'profile.json'), JSON.stringify({ boards: ['greenhouse:example'], keywords: [] }));
  assert.match(runCli('mynextjob.js', ['shortlist', 'profile.json'], options), /^greenhouse:example ok /m);
});
