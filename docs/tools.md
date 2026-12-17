# mynextjob tool reference

[Quickstart](quickstart.md)

The CLI and MCP server accept the same tool names and JSON inputs. Run `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz --help` to list available tools and `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz plan_project --schema` to inspect a tool's inputs. Send one JSON object on standard input to call a tool. [Copy-pastable resume review](resume.md)

| Workflow | Tools |
| --- | --- |
| [Search public boards and read a role](boards.md) | `search_boards`, `get_board_job` |
| [Explore teams using dated public evidence](architecture.md#without-a-posting) | `explore_companies` |
| [Review resume evidence and practice](resume.md) | `review_resume`, `prepare_interview` |
| Compare roles, check location terms and plan a work sample | `compare_opportunities`, `check_work_location`, `plan_project` |
| [Track applications locally](pipeline.md) | `track_application`, `list_applications` |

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

Listing text and work evidence each accept up to 12,000 characters. Titles and criterion phrases accept up to 160 characters. The project goal and work location label each accept up to 240 characters. Supply up to 20 skills of up to 80 characters each. Use tool discovery for the input schemas.
