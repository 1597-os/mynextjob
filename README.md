# mynextjob Community

Bring job descriptions to your AI assistant. Compare the work, check what employers actually say about sponsorship, and turn a missing skill into a small project you can demonstrate.

This is the open-source, local toolkit from [mynextjob](https://mynextjob.work). The hosted service handles live discovery and contacts separately. The three local tools run with Node.js 22 or later, with no dependencies, API keys or build step.

> Try asking your assistant “Compare these two jobs for a backend engineer living in India. Quote any restrictions on where I can work. If I already have the right experience, help me describe it. Otherwise suggest a weekend project.” Paste both listings after the question.

The server reads tool arguments from stdin and writes MCP responses to stdout. It does not fetch URLs, scan files, store inputs, call a model, or contact anyone. The MCP client receives the input and the returned quotes. Its data handling depends on the client you use.

## Run

```sh
git clone https://github.com/1597-os/mynextjob-community.git
cd mynextjob-community
npm test
```

Run `node src/server.js` to start the server. It waits for MCP messages on stdin.

For Claude Code, run this from the cloned directory.

```sh
claude mcp add --transport stdio opportunity-workbench -- node "$PWD/src/server.js"
```

Optionally copy the [Claude skill](skills/opportunity-review/SKILL.md) to `~/.claude/skills/opportunity-review/SKILL.md` and invoke `/opportunity-review`. In your prompt, paste the listings and say what you want to compare or demonstrate. See the [MCP setup guide](https://code.claude.com/docs/en/mcp) and [skill setup guide](https://code.claude.com/docs/en/skills).

The server implements the MCP [stdio transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) with initialization, ping, tool discovery and tool calls. It returns results as JSON in an MCP text content block.

## Compare opportunities

Call `compare_opportunities` with one to twelve listings. Provide up to twelve desired phrases in `criteria` and optionally up to twelve phrases to flag in `exclusions`. Use `|` within a phrase to give alternatives. Both fields work best with short, concrete English phrases.

```json
{
  "listings": [
    {
      "title": "Workshop data assistant",
      "text": "Build SQL dashboards for workshop attendance. Weekend shifts are required."
    },
    {
      "title": "Museum data assistant",
      "text": "Build reporting dashboards. Weekend shifts are not required."
    }
  ],
  "criteria": ["SQL dashboards | reporting dashboards"],
  "exclusions": ["weekend shifts"]
}
```

Each listing gets the fraction of desired criteria that matched, a quote for each match, quotes for exclusions that matched, and a list of criteria with no match. Here both listings score `1`, and the first receives a caution for weekend shifts. Results sort by descending coverage and preserve input order for ties. Cautions carry no score penalty. The `listingNumber` refers to the original one-based position.

Matching uses words near each other, simple English word normalization, and common negation patterns. Quotes are excerpts from the pasted text. Check them in context, especially for conditions, synonyms, ambiguous wording, or contradictory statements. A missing criterion means the matcher found no supporting phrase. Use the score to compare phrase coverage. Hiring and eligibility require separate judgment.

## Plan a project

Call `plan_project` with a `listing` and optionally a `goal`, your own work `evidence`, and a list of `skills`.

```json
{
  "listing": {
    "title": "Workshop data assistant",
    "text": "Build SQL dashboards for workshop attendance."
  },
  "goal": "Show how I would validate a dashboard metric",
  "evidence": "I wrote SQL queries for a fictional workshop dataset.",
  "skills": ["SQL"]
}
```

The tool proposes one work sample. It picks a listing excerpt by word overlap with the goal and then the supplied work evidence, with input order breaking ties. It includes any related evidence excerpts, a synthetic starting case, build steps, a validation check, and a demo outline. If no template matches the selected excerpt, it suggests a worked decision memo. Word overlap gives clues to review. Verify the chosen excerpt represents the work you want to demonstrate. Every generated plan carries the status `proposal_only`.

## Check sponsorship and remote restrictions

Call `check_work_location` with the original English listing text and its location label.

```json
{
  "text": "Visa sponsorship may be available for qualified candidates.",
  "location": "London"
}
```

This English-language heuristic surfaces evidence for review. It distinguishes an offer, a conditional statement, a refusal and missing evidence. Here it returns `conditional`. It also quotes worldwide remote wording and flags restrictions. A remote label alone does not establish worldwide eligibility. Confirm terms with the employer.

## Input limits

Listing text and work evidence each accept up to 12,000 characters. Titles and criterion phrases accept up to 160 characters. The goal accepts up to 240 characters. Supply up to 20 skills of up to 80 characters each. Use tool discovery for the input schemas.

## Tests

The [synthetic test suite](test/checks.js) exercises quoted coverage, exclusions and negation, ties, project selection, input validation, and all three tools through a subprocess over stdio. It runs offline.

## License

[MIT](LICENSE). Please use fictional examples in issues and contributions.
