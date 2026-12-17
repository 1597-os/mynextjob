// Run from the checkout. Only the board IDs and the selected public job ID
// enter the board request URLs. The local resume never enters a network call.
import { readFileSync } from 'node:fs';
import { callTool, tools } from '../src/tools.js';

async function run(name, args) {
  const result = await callTool(tools.find(tool => tool.name === name), args);
  if (result.isError) throw new Error(result.content[0].text);
  return JSON.parse(result.content[0].text);
}
function read(name) {
  try {
    return JSON.parse(readFileSync(name, 'utf8'));
  } catch {
    throw new Error('Could not read the JSON profile.');
  }
}
try {
  const [file, raw] = process.argv.slice(2);
  const { boards, keywords, resume, criteria } = file ? read(file) : read(new URL('./shortlist.json', import.meta.url));
  const { results, diagnostics } = await run('search_boards', { boards, keywords });
  for (const d of diagnostics) {
    console.log(d.board, d.status, d.scanned, 'checked,', d.returned, 'shown', d.truncated ? '(partial)' : '');
  }
  for (const [index, job] of results.entries()) {
    console.log('\n' + (index + 1) + '. ' + job.title, '|', job.location || 'Location unknown');
    for (const { quote, sharedWording } of job.quotes) {
      console.log('  ' + quote + (sharedWording ? ' (shared wording)' : ''));
    }
    console.log(job.url);
  }
  if (diagnostics.every(d => d.status !== 'ok')) process.exitCode = 1;
  if (raw) {
    // The original URL stays stable even if the result order changes.
    const job = await run('get_board_job', { url: raw });
    if (!job.listing) throw new Error('Could not verify the listing. Check the original board.');
    const { listing, location } = job;
    const input = { resume, criteria, listing };
    const review = await run('review_resume', input);
    const locationLabel = [...location].slice(0, 240).join('').trim();
    const terms = await run('check_work_location', {
      text: listing.text,
      ...(locationLabel && { location: locationLabel }),
    });
    console.log('\nREVIEW  /  ' + listing.title);
    if (job.truncated) console.log('Partial text. Check the full listing for terms.');
    console.log('Location evidence:', terms.restriction || terms.remoteQuote || 'Check with employer');
    console.log('Sponsorship:', terms.visa, terms.visaQuote ?? '');
    for (const item of review.evidence) {
      console.log('\n' + item.criterion, '\n  Role:', item.listingQuote ?? 'No match', '\n  You: ', item.resumeQuote ?? 'No match');
    }
    const { drills } = await run('prepare_interview', input);
    for (const drill of drills) console.log('\nPractice / ' + drill.criterion + '\n' + drill.prompt);
    const gap = review.evidence.find(item => item.listingQuote && !item.resumeQuote);
    if (gap) {
      const project = await run('plan_project', { listing, goal: gap.criterion, evidence: resume.slice(0, 12000) });
      console.log('\nAlready done similar work? Start with that story. Otherwise consider:', project.artifact);
      console.log(project.requirementQuote, '\n', project.syntheticStart, '\n', project.validation);
    }
  }
} catch (error) {
  console.error(error.message);
  console.error('Check the JSON file, board identifiers and posting URL. See docs/quickstart.md.');
  process.exitCode = 1;
}
