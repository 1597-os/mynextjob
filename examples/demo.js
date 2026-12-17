// Fictional listings. Run the same handlers the local MCP server exposes.
import { readFileSync } from 'node:fs';
import { callTool, tools } from '../src/tools.js';

const input = JSON.parse(readFileSync(new URL('./resume.json', import.meta.url), 'utf8'));
const listings = [
  {
    ...input.listing,
    text: input.listing.text + ' You can work from anywhere in the world.',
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

console.log('mynextjob | Compare two fictional roles\n');
const { criteria, resume } = input;
const { results } = run('compare_opportunities', { listings, criteria });
for (const item of results) {
  const { text } = listings[item.listingNumber - 1];
  const location = run('check_work_location', { text, location: 'Remote' });
  console.log(item.title + '  ·  ' + item.coverage.length + '/' + criteria.length + ' criteria found');
  for (const match of item.coverage) console.log('  ' + match.quote);
  if (item.missing.length) console.log('  No evidence for ' + item.missing.join(', '));
  console.log('  Location evidence  ' + (location.restriction || location.remoteQuote || 'Unknown'));
  console.log('  Sponsorship  ' + (location.visaQuote || 'Unknown') + '\n');
}

const listing = listings[results[0].listingNumber - 1];
const { evidence, drills } = run('prepare_interview', { listing, resume, criteria });
console.log('Resume evidence | ' + listing.title);
for (const { criterion, listingQuote, resumeQuote } of evidence) {
  console.log(criterion);
  console.log('  Role: ' + (listingQuote ?? 'No match'));
  console.log('  Resume: ' + (resumeQuote ?? 'No match'));
}
for (const drill of drills) {
  console.log('\nPractice | ' + drill.criterion + ' (' + drill.type + ')');
  console.log(drill.prompt);
}

const gap = evidence.find(item => item.listingQuote && !item.resumeQuote);
if (gap) {
  const plan = run('plan_project', { listing, goal: gap.criterion, evidence: resume });
  console.log('\nProposed work sample | ' + plan.artifact);
  console.log(plan.requirementQuote);
  console.log(plan.syntheticStart);
  console.log(plan.validation);
}
