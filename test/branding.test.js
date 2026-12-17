import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import pkg from '../package.json' with { type: 'json' };

test('the package exposes mynextjob and the legacy jobs alias', () => {
  assert.equal(pkg.name, 'mynextjob');
  assert.equal(pkg.version, '0.3.0');
  assert.equal(pkg.author, '1597');
  assert.equal(pkg.homepage, 'https://mynextjob.work');
  assert.equal(pkg.repository, 'github:1597-os/mynextjob');
  assert.deepEqual(pkg.bin, {
    mynextjob: './bin/mynextjob.js',
    jobs: './bin/jobs.js',
  });

  for (const entry of Object.values(pkg.bin)) {
    assert.ok(pkg.files.includes(entry.slice(2)), entry);
  }
});

test('both CLI entry points expose mynextjob help, version and tool schemas', () => {
  for (const entry of ['bin/mynextjob.js', 'bin/jobs.js']) {
    const run = (...args) => {
      const result = spawnSync(process.execPath, [entry, ...args], {
        cwd: new URL('../', import.meta.url),
        encoding: 'utf8',
        timeout: 5000,
      });
      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
      return result.stdout;
    };

    const help = run('--help');
    assert.match(help, /^mynextjob by 1597 \| https:\/\/mynextjob\.work$/m);
    assert.match(help, /^  mynextjob TOOL --schema$/m);
    assert.equal(run('--version').trim(), '0.3.0');
    assert.equal(JSON.parse(run('review_resume', '--schema')).type, 'object');
  }
});
