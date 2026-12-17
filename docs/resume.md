# Resume evidence review and interview practice

Import these synchronous functions from `src/resume.js`. They work locally on supplied text and make no network calls. Use fictional examples when sharing inputs or outputs.

```js
import { prepareInterview, reviewResume } from './src/resume.js';

const input = {
  resume: 'Built a stock dashboard using SQL.',
  listing: {
    title: 'Inventory Analyst',
    text: 'Use SQL to investigate stock discrepancies. Produce demand forecasts.',
  },
  criteria: ['SQL', 'demand forecasts | forecasting'],
};

const review = reviewResume(input);
const practice = prepareInterview(input);
```

Supply strings for `resume`, `listing.title`, and `listing.text`. Empty source text is allowed. `criteria` is an array of nonblank phrases and may be empty. Use `|` between alternative phrasings of the same criterion. The listing title serves as a display label.

`reviewResume` returns `title`, `evidence`, and `questions`. Each evidence entry has a `criterion`, `listingQuote`, and `resumeQuote`. The function runs `rankEvidence` on each source independently and preserves criteria order. Each quote is a verbatim excerpt of its source. A value of `null` means the matcher found no positive phrase match. Each missing quote generates a `{ criterion, source, question }` entry, where `source` is `listing` or `resume`.

`prepareInterview` returns those same fields plus `drills`. Each drill carries the evidence entry's fields plus `type`, `prompt`, and `steps`. An `experience` drill uses both excerpts and asks you to explain your contribution and a result you can substantiate. A `scenario` drill uses a listing excerpt with no resume match and asks how you would handle a hypothetical assignment. Criteria without a listing match yield a clarification question instead of a drill.

Phrase matches are leads to review in context. Check whether an excerpt describes an actual responsibility or contribution before relying on it. The matcher may miss synonyms or match mentions with a different meaning. Keep claims about responsibilities and results grounded in what you can substantiate.

Run `node --test test/resume.test.js` from the repository root.
