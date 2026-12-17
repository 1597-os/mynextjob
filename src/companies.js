import { rankEvidence } from './evidence.js';

// A release note is a reason to research a team, never proof of a vacancy.
export function exploreCompanies({ signals, criteria, resume }, now = new Date()) {
  const groups = new Map();
  const skipped = [];
  const seen = new Set();
  for (const [index, signal] of signals.entries()) {
    const { company, date, url, text } = signal;
    let source;
    try { source = new URL(url); } catch { /* handled below */ }
    const day = Date.parse(date);
    if (!source || source.protocol !== 'https:' || source.username || source.password ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(day) || day > now.getTime() ||
        new Date(day).toISOString().slice(0, 10) !== date) {
      skipped.push({ signal: index + 1, reason: 'Use a valid HTTPS source and a past or current YYYY-MM-DD date.' });
      continue;
    }
    source.hash = '';
    const key = company.trim().toLowerCase();
    const identity = JSON.stringify([key, source.href]);
    if (seen.has(identity)) continue;
    seen.add(identity);
    if (!groups.has(key)) groups.set(key, { company: company.trim(), sources: [] });
    const { coverage } = rankEvidence(text, criteria, []);
    groups.get(key).sources.push({
      url: source.href, date, ageDays: Math.floor((now.getTime() - day) / 86400000),
      matches: coverage.filter(item => item.quote),
    });
  }

  const evidence = rankEvidence(resume, criteria, []).coverage;
  const companies = Array.from(groups.values(), ({ company, sources }) => {
    sources.sort((a, b) => b.date.localeCompare(a.date));
    const covered = new Set(sources.flatMap(s => s.matches.map(m => m.criterion)));
    const overlap = evidence.filter(m => m.quote && covered.has(m.criterion));
    return {
      company, sources, overlap, vacancy: 'unverified',
      nextQuestion: overlap.length
        ? 'Which team owns this work, and what example of your contribution can you share?'
        : 'Does this company work on an adjacent problem you want to explore?',
    };
  });
  companies.sort((a, b) => b.overlap.length - a.overlap.length ||
    b.sources[0].date.localeCompare(a.sources[0].date));
  return { companies, skipped, note: 'Supplied sources and dates are unverified. Confirm team ownership and hiring before outreach.' };
}
