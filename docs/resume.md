# Resume evidence review and interview practice

Review a fictional resume against a payments role with this POSIX shell example.

```sh
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz review_resume <<'JSON'
{
  "resume": "I built checkout APIs in Go and investigated duplicate payments.",
  "listing": {
    "title": "Payments engineer",
    "text": "Build payment APIs in Go. Reduce tail latency for checkout."
  },
  "criteria": [
    "Go",
    "tail latency"
  ]
}
JSON
```

Use the same JSON with `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz prepare_interview` to generate interview drills. From a development checkout, use `node bin/mynextjob.js review_resume < examples/resume.json` or `node bin/mynextjob.js prepare_interview < examples/resume.json`.

Both mynextjob tools work locally on supplied text. Their CLI and MCP inputs require a nonblank resume (up to 24,000 characters), a nonblank listing title and text (up to 160 and 12,000 characters respectively), and one to twelve nonblank criteria (up to 160 characters each). Use fictional examples when sharing inputs or outputs.

The following synchronous functions are also available from `src/resume.js`.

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

When calling the functions directly, supply strings for `resume`, `listing.title`, and `listing.text`. Empty source text is allowed. `criteria` is an array of nonblank phrases and may be empty. Use `|` between alternative phrasings of the same criterion. The listing title serves as a display label.

`reviewResume` returns `title`, `evidence`, and `questions`. Each evidence entry has a `criterion`, `listingQuote`, and `resumeQuote`. The function runs `rankEvidence` on each source independently and preserves criteria order. Each quote is a verbatim excerpt of its source. A value of `null` means the matcher found no positive phrase match. Each missing quote generates a `{ criterion, source, question }` entry, where `source` is `listing` or `resume`.

`prepareInterview` returns those same fields plus `drills`. Each drill carries the evidence entry's fields plus `type`, `prompt`, and `steps`. An `experience` drill uses both excerpts and asks you to explain your contribution and a result you can substantiate. A `scenario` drill uses a listing excerpt with no resume match and asks how you would handle a hypothetical assignment. Criteria without a listing match yield a clarification question instead of a drill.

Phrase matches are leads to review in context. Check whether an excerpt describes an actual responsibility or contribution before relying on it. The matcher may miss synonyms or match mentions with a different meaning. Keep claims about responsibilities and results grounded in what you can substantiate.

Run `node --test test/resume.test.js` from the repository root.
