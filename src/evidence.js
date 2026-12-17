const stopWords = new Set(
  ('a an and are as at be been being but by can could did do does for from had has have how i in into is it its ' +
    'may me might my no nor not of on or our shall should so than that the their them then there these they ' +
    'this those to up us was we were what when where which who will with would you your').split(' '),
);

const negators = new Set(['no', 'not', 'never', 'without', 'neither', 'nor', 'cannot', 'except']);
const negatedPredicates = new Set(['expected', 'included', 'involved', 'needed', 'necessary', 'required', 'supported']);
const negativePredicates = new Set(['excluded', 'forbidden', 'prohibited']);
const auxiliaries = new Set(['am', 'are', 'be', 'been', 'being', 'is', 'was', 'were', 'will', 'would']);
const subjectBoundaries = new Set(['and', 'or', 'that', 'which']);

function words(text) {
  return text.normalize('NFKC').toLowerCase().replaceAll('’', "'")
    .match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:'[\p{L}]+)?(?:\+\+|#)?/gu) ?? [];
}

function term(word) {
  word = word.replace(/'s$/, '');
  if (/^[a-z]{4,}$/.test(word)) {
    if (word.length > 4 && word.endsWith('ies')) {
      word = word.slice(0, -3) + 'y';
    } else if (/(?:ch|sh|ss|x|z)es$/.test(word)) {
      word = word.slice(0, -2);
    } else if (!/(?:ss|us|is)$/.test(word) && word.endsWith('s')) {
      word = word.slice(0, -1);
    }
    if (word.length > 5 && word.endsWith('ing')) {
      word = word.slice(0, -3).replace(/([bdgmnprt])\1$/, '$1');
    } else if (word.length > 4 && /[^e]ed$/.test(word)) {
      word = word.slice(0, -2).replace(/([bdgmnprt])\1$/, '$1');
    }
    if (word.length > 3 && word.endsWith('e')) word = word.slice(0, -1);
  }
  return word;
}

function isNegated(word, next) {
  if (word === 'not' && (next === 'only' || next === 'just' || next === 'merely')) return false;
  return negators.has(word) || word.endsWith("n't") || /^(?:lack|avoid)(?:s|ed|ing)?$/.test(word)
    || (word === 'rather' && next === 'than') || (word === 'instead' && next === 'of');
}

function positiveRuns(clause) {
  const tokens = words(clause);
  const negated = new Set();

  for (const [index, word] of tokens.entries()) {
    const next = tokens[index + 1];
    const previous = tokens[index - 1];
    const negation = isNegated(word, next);
    if (negation) {
      for (let offset = index; offset < Math.min(tokens.length, index + 7); offset++) {
        negated.add(offset);
      }
    }

    // A negative predicate can also follow the evidence, as in “travel isn't required”.
    const deniesSubject = (negation && (
      (next !== undefined && negatedPredicates.has(next)) ||
      (next === 'part' && tokens[index + 2] === 'of') ||
      (next === 'a' && tokens[index + 2] === 'requirement')
    ))
      || (negativePredicates.has(word) && previous !== undefined && auxiliaries.has(previous));
    if (deniesSubject) {
      for (let offset = index - 1; offset >= Math.max(0, index - 5); offset--) {
        const token = tokens[offset];
        if (token === undefined || subjectBoundaries.has(token)) break;
        negated.add(offset);
      }
    }
  }

  const runs = [];
  let run = [];
  for (const [index, word] of tokens.entries()) {
    if (negated.has(index)) {
      if (run.length > 0) runs.push(run);
      run = [];
    } else if (!stopWords.has(word)) {
      run.push(term(word));
    }
  }
  if (run.length > 0) runs.push(run);
  return runs;
}

function sentences(text) {
  return text.split(/(?<=[.!?]["'”’)\]]*)[^\S\r\n]+|\r\n?|\n/)
    .map(quote => quote.trim())
    .filter(Boolean)
    .map(quote => ({
      quote,
      runs: quote.split(/[;:—–]|\b(?:but|however|whereas|although|yet)\b/iu).flatMap(positiveRuns),
    }));
}

function matchQuality(run, phrase, required) {
  let best = 0;
  for (const [start, first] of run.entries()) {
    if (!required.has(first)) continue;
    const remaining = new Map(required);
    let matched = 0;
    // Allow intervening words, but keep the match local to the task phrase.
    for (let end = start; end < Math.min(run.length, start + phrase.length + 4); end++) {
      const word = run[end];
      if (word === undefined) break;
      const count = remaining.get(word) ?? 0;
      if (count === 0) continue;
      remaining.set(word, count - 1);
      if (++matched < phrase.length) continue;

      const span = end - start + 1;
      const exact = span === phrase.length && phrase.every((token, offset) => token === run[start + offset]);
      if (exact) return 2;
      best = Math.max(best, phrase.length / span);
      break;
    }
  }
  return best;
}

function bestQuote(index, criterion) {
  const alternatives = criterion.split('|')
    .map(alternative => words(alternative).filter(word => !stopWords.has(word)).map(term))
    .filter(phrase => phrase.length > 0)
    .map(phrase => {
      const required = new Map();
      for (const word of phrase) required.set(word, (required.get(word) ?? 0) + 1);
      return { phrase, required };
    });

  let best;
  for (const { quote, runs } of index) {
    for (const { phrase, required } of alternatives) {
      for (const run of runs) {
        const quality = matchQuality(run, phrase, required);
        if (quality === 0) continue;
        if (!best || quality > best.quality || (quality === best.quality && phrase.length > best.specificity)) {
          best = { quote, quality, specificity: phrase.length };
        }
      }
    }
  }
  return best?.quote;
}

export function rankEvidence(text, criteria, exclusions) {
  const index = sentences(text);
  const coverage = [];
  const cautions = [];
  const missing = [];

  for (const criterion of criteria) {
    const quote = bestQuote(index, criterion);
    if (quote === undefined) missing.push(criterion);
    else coverage.push({ criterion, quote });
  }

  for (const criterion of exclusions) {
    const quote = bestQuote(index, criterion);
    if (quote !== undefined) cautions.push({ criterion, quote });
  }

  const score = criteria.length === 0 ? 0 : coverage.length / criteria.length;
  return { score, coverage, cautions, missing };
}
