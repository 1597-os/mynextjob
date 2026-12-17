import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, isAbsolute, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

// Keep this list independent of package.json so broader npm globs cannot silently
// add local resumes, application records, credentials, or other unexpected files.
const packageFiles = [
  'LICENSE',
  'README.md',
  'bin/jobs.js',
  'bin/mynextjob.js',
  'examples/companies.json',
  'examples/demo.js',
  'examples/resume.json',
  'examples/search.json',
  'examples/shortlist.js',
  'examples/shortlist.json',
  'package.json',
  'src/boards.js',
  'src/companies.js',
  'src/evidence.js',
  'src/international-evidence.js',
  'src/pipeline.js',
  'src/places.js',
  'src/posting.js',
  'src/project.js',
  'src/resume.js',
  'src/server.js',
  'src/tools.js',
];

const timeout = 30_000;

function run(command, args, options) {
  const result = spawnSync(command, args, { ...options, encoding: 'utf8', timeout });
  if (result.error) throw new Error(`${command} ${args[0]} failed`, { cause: result.error });
  assert.equal(result.status, 0, `${command} ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
}

async function checkMcp(args, options, version) {
  const child = spawn('npx', [...args, 'mcp'], { ...options, detached: true });
  let childError;
  let stderr = '';
  let timedOut = false;
  child.on('error', error => { childError = error; });
  child.stdin.on('error', error => { childError = error; });
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
  const closed = new Promise(resolve => child.once('close', resolve));
  const output = createInterface({ input: child.stdout, crlfDelay: Infinity });
  const replies = output[Symbol.asyncIterator]();

  function stop() {
    if (child.pid === undefined) return;
    try {
      // Terminate npx and the installed CLI together if the server stalls.
      process.kill(-child.pid, 'SIGKILL');
    } catch (error) {
      if (error.code !== 'ESRCH') throw error;
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    stop();
  }, timeout);
  const send = frame => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...frame }) + '\n');

  async function response(id) {
    const { done, value } = await replies.next();
    assert.ok(!done, `MCP closed before replying to request ${id}: ${stderr}`);
    const reply = JSON.parse(value);
    assert.equal(reply.jsonrpc, '2.0');
    assert.equal(reply.id, id);
    assert.equal(reply.error, undefined, `MCP request ${id} returned an error`);
    return reply.result;
  }

  try {
    const protocolVersion = '2025-11-25';
    send({
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion,
        capabilities: {},
        clientInfo: { name: 'package-smoke-check', version: '1' },
      },
    });
    const initialized = await response(1);
    assert.equal(initialized.protocolVersion, protocolVersion);
    assert.equal(initialized.serverInfo.name, 'mynextjob');
    assert.equal(initialized.serverInfo.version, version);
    assert.ok(initialized.capabilities.tools, 'MCP did not advertise tool support');

    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list' });
    const { tools } = await response(2);
    assert.ok(tools.some(tool => tool.name === 'review_resume'), 'MCP did not list review_resume');

    const resume = 'I built a Go service for a fictional library.';
    const listing = { title: 'Library engineer', text: 'Build services in Go.' };
    send({
      id: 3,
      method: 'tools/call',
      params: { name: 'review_resume', arguments: { resume, listing, criteria: ['Go'] } },
    });
    const review = await response(3);
    assert.ok(!review.isError, 'review_resume returned a tool error');
    assert.equal(review.content[0].type, 'text');
    assert.deepEqual(JSON.parse(review.content[0].text).evidence, [
      { criterion: 'Go', listingQuote: listing.text, resumeQuote: resume },
    ]);
    child.stdin.end();
    assert.ok((await replies.next()).done, 'MCP printed unexpected output after stdin closed');
    assert.equal(await closed, 0, `MCP did not exit cleanly: ${stderr}`);
    if (childError) throw childError;
  } catch (error) {
    if (timedOut) throw new Error('MCP did not complete and exit within 30 seconds', { cause: error });
    throw error;
  } finally {
    clearTimeout(timer);
    if (child.exitCode === null && child.signalCode === null) stop();
    await closed;
    output.close();
  }
}

const project = fileURLToPath(new URL('..', import.meta.url));
const directory = mkdtempSync(resolve(tmpdir(), 'mynextjob-package-'));
try {
  const { version } = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
  const path = (process.env.PATH ?? '').split(delimiter)
    .filter(entry => isAbsolute(entry) && !entry.split(/[\\/]/).includes('node_modules'))
    .join(delimiter);
  const options = {
    cwd: directory,
    env: {
      PATH: path,
      HOME: directory,
      XDG_CONFIG_HOME: directory,
      TMPDIR: directory,
      npm_config_cache: join(directory, 'cache'),
      npm_config_userconfig: join(directory, 'user.npmrc'),
      npm_config_globalconfig: join(directory, 'global.npmrc'),
      npm_config_offline: 'true',
      npm_config_ignore_scripts: 'true',
      npm_config_audit: 'false',
      npm_config_fund: 'false',
      npm_config_update_notifier: 'false',
    },
  };
  const packages = JSON.parse(run('npm', ['pack', '--json', project], options));
  assert.equal(packages.length, 1);
  const [packed] = packages;
  assert.equal(packed.name, 'mynextjob');
  assert.equal(packed.version, version);
  const filename = `mynextjob-${version}.tgz`;
  assert.equal(packed.filename, filename);
  const expected = new Set(packageFiles);
  const included = new Set(packed.files.map(file => file.path));
  const unexpected = packed.files.filter(file => !expected.has(file.path));
  // Unexpected filenames may themselves contain personal information.
  assert.equal(unexpected.length, 0, 'Tarball includes files outside the release allowlist');
  assert.equal(included.size, packed.files.length, 'Tarball file list contains duplicates');
  assert.deepEqual(packageFiles.filter(file => !included.has(file)), [], 'Tarball is missing release files');
  console.log(`Package file list verified (${included.size} files).`);

  const args = ['-y', `--package=${join(directory, filename)}`, 'mynextjob'];
  assert.equal(run('npx', [...args, '--version'], options).trim(), version);
  assert.match(run('npx', [...args, 'demo'], options), /Compare two fictional roles/);
  await checkMcp(args, options, version);
  console.log(`mynextjob ${version}: offline npx version, demo, and MCP checks passed.`);
} finally {
  rmSync(directory, { recursive: true, force: true });
}
