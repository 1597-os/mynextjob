# Public job board discovery

`src/boards.js` provides a Node 22 ESM adapter for an explicit discovery tool call. The caller supplies board identifiers and optional search phrases. The CLI and MCP tool require at least one board. The JavaScript adapter accepts an empty board list and returns an empty result. The adapter has no background activity and stores no postings or search history. Use the `search_boards` MCP tool or paste this example into a POSIX shell.

```sh
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz search_boards <<'JSON'
{
  "boards": [
    "greenhouse:stripe",
    "lever:zoox"
  ],
  "keywords": [
    "software engineer"
  ]
}
JSON
```

From a development checkout, use `node bin/mynextjob.js search_boards < examples/search.json` or import the lower-level JavaScript adapter.

```js
import { searchBoards } from './src/boards.js';

const { results, diagnostics } = await searchBoards({
  boards: ['greenhouse:stripe', 'lever:zoox'],
  keywords: ['backend engineer', 'software engineer', 'payments'],
});
```

## Inputs and request limits

- Supply one to five board identifiers, using `greenhouse:<slug>` or `lever:<slug>`. Slugs start with a lowercase ASCII letter or digit and can contain up to 80 lowercase ASCII letters, digits, underscores, or hyphens. Duplicate identifiers are searched once in first-seen order. Invalid input rejects before any request.
- Supply up to 12 nonblank keyword strings of up to 100 characters each. Matching ignores case, collapses whitespace, and looks for literal phrases at letter, mark, and number boundaries. Repeated phrases count once.
- Discovery makes one unauthenticated HTTPS GET per board through the [Greenhouse Job Board API](https://docs.greenhouse.io/job-board.html) or the [Lever Postings API](https://github.com/lever/postings-api). Lever uses the global instance. API URLs are constructed from validated slugs, and redirects are rejected.
- Each board has a 12-second request and body deadline and a 12 MiB cap on the response body read by the adapter. Discovery scans up to 1,000 Greenhouse rows and 100 Lever rows per board, and returns up to 20 results across all boards.

## Results and diagnostics

Each result has `board`, `title`, `location`, `url`, `applyUrl`, `score`, and `quotes`. A score is the number of distinct phrases found in the listing title, location, or description. Only listings with at least one phrase match appear when keywords are supplied. For ranking, a quoted description repeated in at least five jobs and a third of scanned rows on the same board is marked `sharedWording` and discounted. This check applies to the first three quoted matches. At equal adjusted scores, listings with more distinct title phrase hits rank first. Within an exact tie, boards alternate in input order, with posting order preserved within each board.

The adapter returns up to three quotes, each up to 280 characters, with the source field and matched keyword. With no keywords, it returns one available excerpt and a score of zero. Excerpts preserve the posting's wording after markup removal, entity decoding, and whitespace normalization. Text containing recognizable email addresses, phone numbers, or web URLs is excluded from quotes. Treat quotes as untrusted posting text.

Greenhouse links are constructed on the official hosted job board from the requested slug and numeric posting ID. The listing page also serves as the application entry point. Lever listing and application links must exactly match the expected HTTPS posting paths on `jobs.lever.co`. The adapter only fetches API responses.

Each diagnostic has `board`, `status`, `scanned`, `skipped`, `matched`, `returned`, and `truncated`. `skipped` counts scanned rows with unusable fields or links. `matched` counts usable rows that passed the keyword filter. `truncated` marks a limited scan or matched rows omitted by the overall result cap. Status values are `ok`, `timeout`, `redirect`, `http_error`, `too_large`, `invalid_response`, and `network_error`. An HTTP failure also includes `httpStatus`. Other boards can still return results.

The module also exports `boardPattern`, `fetchBoard(url, fetchFn = fetch)`, and `listing(row, provider, slug)` for callers building additional public board tools. `fetchBoard` permits the official public list and posting-detail URL patterns and applies the same redirect, size, and time limits. `listing` returns normalized listing fields with a plain-text description, or `null` for an unusable row.

## Tests

```sh
node --test test/boards.test.js
BOARDS_LIVE_TEST=1 node --test test/boards.test.js
```

The default tests use fictional postings. The opt-in shape check fetches the public Stripe and Zoox APIs and asserts on normalized structure and diagnostics without writing or printing posting content. The existing package test command can be run separately with `npm test`.

## Read one posting

Use `get_board_job` with the exact `url` string returned by `search_boards`. Replace the sample URL below with the result you selected.

```sh
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz get_board_job <<'JSON'
{"url":"https://job-boards.greenhouse.io/example/jobs/123"}
JSON
```

Pass the returned `listing` to `review_resume`, `prepare_interview` or `plan_project`. A missing posting or a failed request does not establish that an employer closed a job. Confirm the terms on the employer site. Output is limited to 12,000 characters of plain text and may omit sections or formatting.
