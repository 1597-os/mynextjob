#!/usr/bin/env node
import { tools, callTool } from '../src/tools.js';

const [name, flag] = process.argv.slice(2);
const tool = tools.find(t => t.name === name);
if (!name || name === '--help') {
  console.log('Find Your Next Job\n\n  jobs TOOL < input.json\n  jobs TOOL --schema\n');
  for (const t of tools) console.log(t.name.padEnd(24), t.description);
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
