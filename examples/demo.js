// Fictional listings. Run the same handlers the local MCP server exposes.
import { callTool, tools } from '../src/tools.js';

const listings = [
  {
    title: 'Payments engineer',
    text: 'Build payment APIs in Go. Reduce tail latency for checkout. You can work from anywhere in the world.',
  },
  {
    title: 'Platform engineer',
    text: 'Build internal services in Go. Remote worldwide. We hire only in France. Visa sponsorship is not available.',
  },
];

function run(name, args) {
  const result = callTool(tools.find(tool => tool.name === name), args);
  if (result.isError) throw new Error(result.content[0].text);
  return JSON.parse(result.content[0].text);
}

console.log('mynextjob  /  Two fictional listings, one shortlist\n');
const { results } = run('compare_opportunities', { listings, criteria: ['Go', 'tail latency'] });
for (const item of results) {
  const { text } = listings[item.listingNumber - 1];
  const location = run('check_work_location', { text, location: 'Remote' });
  console.log(item.title + '  ·  ' + item.coverage.length + '/2 criteria found');
  for (const match of item.coverage) console.log('  ' + match.quote);
  if (item.missing.length) console.log('  No evidence for ' + item.missing.join(', '));
  console.log('  Location evidence  ' + (location.restriction || location.remoteQuote || 'Unknown'));
  console.log('  Sponsorship  ' + (location.visaQuote || 'Unknown') + '\n');
}

const plan = run('plan_project', { listing: listings[results[0].listingNumber - 1], goal: 'tail latency' });
console.log('Work sample  /  ' + plan.artifact);
console.log(plan.requirementQuote);
console.log(plan.syntheticStart);
console.log(plan.validation);
