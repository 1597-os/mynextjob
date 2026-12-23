#!/usr/bin/env node
import pkg from '../package.json' with { type: 'json' };
import { tools, callTool } from '../src/tools.js';

const [name, flag] = process.argv.slice(2);
const tool = tools.find(t => t.name === name);
if (!name || name === '--help') {
  console.log(`${pkg.name} by ${pkg.author} | ${pkg.homepage}
GitHub: https://github.com/1597-os/mynextjob
If this helps your search, a star on GitHub helps other job seekers find it.

Connect Claude Code (Node.js 22+):
  claude mcp add --transport stdio mynextjob -- npx -y mynextjob mcp

Try the examples:
  npx -y mynextjob demo         Compare fictional roles offline
  npx -y mynextjob shortlist    Search public job boards with a sample profile

  mynextjob shortlist [profile.json] [posting-url]
  mynextjob TOOL < input.json
  mynextjob TOOL --schema
  mynextjob --help           List tools
  mynextjob --version`);
  if (name === '--help') {
    console.log('\nAvailable tools:\n');
    for (const t of tools) console.log(t.name.padEnd(24), t.description);
  }
} else if (name === '--version') {
  console.log(pkg.version);
} else if (name === 'mcp') {
  await import('../src/server.js');
} else if (name === 'demo') {
  await import('../examples/demo.js');
} else if (name === 'shortlist') {
  // The standalone example reads the optional profile and posting URL from argv.
  process.argv.splice(2, 1);
  await import('../examples/shortlist.js');
} else if (!tool) {
  console.error('Unknown or disabled tool. Use --help to list available tools.');
  process.exitCode = 1;
} else if (flag === '--schema') {
  console.log(JSON.stringify(tool.inputSchema, null, 2));
} else {
  let input = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    input += chunk;
    if (input.length > 1000000) break;
  }
  try {
    if (input.length > 1000000) throw new Error();
    const result = await callTool(tool, JSON.parse(input || '{}'));
    if (result.isError) {
      console.error(result.content[0].text);
      process.exitCode = 1;
    } else {
      console.log(JSON.stringify(JSON.parse(result.content[0].text), null, 2));
    }
  } catch {
    console.error('Provide one JSON object on stdin, up to one million characters.');
    process.exitCode = 1;
  }
}
