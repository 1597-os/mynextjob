# Can we find ten relevant openings?

December 16, 2026 · Internal research · [Back to mynextjob](../README.md)

Our target is ten relevant openings at distinct employers for at least eight of ten scenarios. An average can hide a bad experience for an individual. In the assisted pilot, 94 openings passed review, yet the technical writer and senior full-stack engineer each got only seven.

## Results by role

Each cell counts openings out of ten requested. The international search applied a stricter eligibility test.

| Role | Earlier replay | Assisted research | International search |
|---|---:|---:|---:|
| Backend engineer | 6 | 10 | 0 |
| Data engineer | 8 | 10 | 2 |
| Frontend engineer | 5 | 10 | 1 |
| Machine learning engineer | 10 | 10 | 2 |
| Product designer | 9 | 10 | 3 |
| Product manager | 10 | 10 | 3 |
| Senior full-stack engineer | 7 | 7 | 0 |
| Site reliability engineer | 9 | 10 | 1 |
| Technical writer | 4 | 7 | 1 |
| iOS engineer | 8 | 10 | 1 |
| **Filled slots** | **76/100** | **94/100** | **14/100** |
| **Complete lists** | **2/10** | **8/10** | **0/10** |

## How we tested

- **Replay.** We combined searches using original and expanded role terms against a saved set of employer postings. Both reviewers had to accept each match. A separate, harder set of ten fictional scenarios scored 2/100 slots in replay. We did not repeat that set in the assisted pilot.
- **Assisted research.** We refreshed public boards and ran additional searches for gaps. Advisors selected openings outside the hosted app. Two independent reviewers read available job descriptions without seeing rankings or prior votes. Both had to agree. For example, a developer relations role with occasional documentation work fell short for a technical writer.
- **International search.** A separate live search required evidence for sponsorship or worldwide remote work in addition to role fit. A missing eligibility statement can leave a slot empty even when the company might consider the applicant.

The ten reused scenarios summarized role, country and work duties. They omitted parts of a real candidate's history and constraints. The runs differed in sources, review methods and eligibility requirements. Subtracting one column from another cannot tell us how much the product improved.

## How sensitive was the result?

For the same 100 assisted selections, the initial review using excerpts with longer text available accepted 98. Blind full-description review accepted 94. Reusing older votes wherever available and the initial review elsewhere gave 83. The number of complete lists changed from eight to two under that last rule. Reviewer disagreements and empty slots count as misses.

## Check the arithmetic

From a checkout of this repository with Node.js 22 or later, run

```sh
node docs/check-scores.mjs
```

[Scores](scores.json) · [Counting script](check-scores.mjs)

For each assisted selection, the two digits are reviewer votes. Only `11` passes. The three sets are `full`, `excerpts` and `prior`. Replay and international results are per-role counts. The script recomputes the totals without rerunning live searches or grading. We omit personal details and source texts.

## What remains unmeasured

These tests cover openings. They do not measure the success of the npm package or the hosted first conversation, outreach replies, interviews or offers.

## Company discovery

December 17, 2026 · Same ten scenarios · No job listings

We gave Claude Code (Sonnet) an isolated MCP search tool with 4,317 public company descriptions and empty job tables. It chose search terms, evaluated company evidence and proposed work samples. Each reviewer saw the relevant work experience, company description and proposed contribution. Both independent model reviewers had to agree that a documented product fact connected to demonstrated work and a concrete contribution. We counted each domain once per scenario.

| Stage | Accepted slots | Complete lists |
|---|---:|---:|
| First MCP searches | 89/100 | 6/10 |
| Wider searches | 92/100 | 5/10 |
| Review proposals | 96/100 | 6/10 |
| Pair company quotes with stated skills and search again for gaps | 95/100 | 6/10 |
| Check whether each proposal addresses a distinctive workflow | 94/100 | 5/10 |
| Revise six options using feedback and regrade every lead | 100/100 | 10/10 |

A generic HTTP demo, for example, left out why a mobile release team would care. A stronger proposal tested the integration at the point where a build becomes available to testers.

The last round used earlier reviewer feedback and a fresh pair of graders. Those reviewers do not run in ordinary chats. The test reused the same profiles, and later stages reused earlier search results. It measures assisted product fit only. Hiring, work authorization, named contacts, replies and interviews were outside this test. We have yet to test ChatGPT’s recommendation quality.
