import { rankEvidence } from './evidence.js';

function quotesByCriterion(text, criteria) {
  return new Map(rankEvidence(text, criteria, []).coverage.map(({ criterion, quote }) => [criterion, quote]));
}

export function reviewResume({ resume, listing, criteria }) {
  if (typeof resume !== 'string' || typeof listing?.title !== 'string' || typeof listing.text !== 'string') {
    throw new TypeError('Resume, listing title and listing text must be strings.');
  }
  if (!Array.isArray(criteria) || [...criteria].some(criterion => typeof criterion !== 'string' || !criterion.trim())) {
    throw new TypeError('Criteria must be an array of nonblank strings.');
  }

  const resumeQuotes = quotesByCriterion(resume, criteria);
  const listingQuotes = quotesByCriterion(listing.text, criteria);
  const evidence = criteria.map(criterion => ({
    criterion,
    listingQuote: listingQuotes.get(criterion) ?? null,
    resumeQuote: resumeQuotes.get(criterion) ?? null,
  }));
  const questions = [];
  for (const { criterion, listingQuote, resumeQuote } of evidence) {
    if (listingQuote === null) {
      questions.push({
        criterion,
        source: 'listing',
        question: 'Can you point to listing language that connects this criterion to the role, or confirm its relevance with the employer?',
      });
    }
    if (resumeQuote === null) {
      questions.push({
        criterion,
        source: 'resume',
        question: 'What real example, if any, shows your own work on this criterion? What did you do, and what result can you substantiate?',
      });
    }
  }
  return { title: listing.title, evidence, questions };
}

export function prepareInterview(input) {
  const review = reviewResume(input);
  const drills = [];
  for (const entry of review.evidence) {
    if (entry.listingQuote === null) continue;
    if (entry.resumeQuote === null) {
      drills.push({
        ...entry,
        type: 'scenario',
        prompt: 'Take the listing excerpt as a hypothetical assignment. How would you approach the part related to this criterion?',
        steps: [
          'State what you would clarify before starting.',
          'Describe your first steps and how you would check the result.',
          'Label each proposed action as hypothetical. If you share related experience, state how it differs.',
        ],
      });
    } else {
      drills.push({
        ...entry,
        type: 'experience',
        prompt: 'If the resume excerpt reflects work you did, explain how your contribution relates to the listing excerpt.',
        steps: [
          'Describe the situation and your responsibility in 60 to 90 seconds.',
          'Explain one decision you made and why. Identify work done by others.',
          'Describe the result you can substantiate and how you would apply what you learned to this role.',
        ],
      });
    }
  }
  return { ...review, drills };
}
