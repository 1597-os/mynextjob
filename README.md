# mynextjob

**Find teams worth approaching. Show them work that fits.**

Search public job boards with Claude or Codex, check where you can work, and turn a gap in your resume into a project you can demo.

Free, open-source toolkit by 1597. Requires Node.js 22 or later.

[Hosted app](https://mynextjob.work) · [Quickstart](#quickstart) · [Tools and workflow](#tools-and-workflow) · [Benchmarks](#search-benchmarks) · [MIT license](https://github.com/1597-os/mynextjob/blob/main/LICENSE)

[![GitHub stars](https://img.shields.io/github/stars/1597-os/mynextjob?style=social)](https://github.com/1597-os/mynextjob)

Job seekers deserve a free, open-source toolkit they can run themselves. If mynextjob helps your search, a star on GitHub helps other job seekers find it.

## Quickstart

Install in Claude Code.

```sh
claude mcp add --transport stdio mynextjob -- npx -y mynextjob mcp
```

Try this in Claude Code.

> Search Stripe’s Greenhouse board for backend roles. Quote any location restrictions on a promising role and flag anything unclear. Compare the role with this resume excerpt and give me one interview question to practice.
>
> I built checkout APIs in Go and investigated duplicate payments.

## Find a team before it posts a job

You improved checkout reliability. A startup writes about retrying failed payouts. Is that enough to start a conversation?

Give Claude a dated engineering post, its URL and a short description of your work. Try this prompt.

> Use `explore_companies` to check where my experience overlaps with this team's problem. Quote the evidence. Suggest one small demo I could build and one question for the engineering lead. Keep hiring status separate.

A useful demo might replay a failed payout twice and show that the recipient gets paid once. A technical post gives you a reason to reach out. Only an opening or direct confirmation establishes that the team is hiring.

[Try a complete example](https://github.com/1597-os/mynextjob/blob/main/docs/architecture.md#without-a-posting)

## See what changes

Two fictional roles from the demo.

| Role | Exact wording | What to ask or do |
|---|---|---|
| Platform engineer | “Remote worldwide. We hire only in France.” | Ask the recruiter to confirm where they can hire before applying. |
| Payments engineer | “You can work from anywhere in the world.” “Build payment APIs in Go.” “Reduce tail latency for checkout.” | Practice explaining your work on Go checkout APIs and how you’d investigate slow requests. |

![mynextjob v0.4.1 by 1597 and an example listing with a France-only hiring restriction](https://raw.githubusercontent.com/1597-os/mynextjob/main/docs/cover.svg)

## Run in your terminal

```sh
npx -y mynextjob demo
npx -y mynextjob shortlist
```

`demo` runs the fictional comparison locally. `shortlist` searches public Stripe and Zoox postings. [Choose your own boards](https://github.com/1597-os/mynextjob/blob/main/docs/boards.md).

## Connect ChatGPT

Use the hosted beta in a workspace that supports [custom MCP servers](https://developers.openai.com/api/docs/guides/custom-mcp-server). Open ChatGPT Plugins, choose **+ → Add custom MCP server**, and enter the following settings.

| Setting | Value |
|---|---|
| Name | mynextjob |
| Server URL | `https://mynextjob.work/jobos/mcp` |
| Authentication | OAuth with dynamic registration |

Sign in with Google, select mynextjob in a conversation and try this request.

> I’ve built Python APIs and Kafka consumers. Find teams solving integration problems even if they haven’t posted a job. Use free sources only. For each team, quote the evidence and suggest a small demo with a measurable test. Mark hiring and location as unknown unless confirmed.

This connects to the hosted service. The local commands above run the separate open-source toolkit.

## Other MCP clients

<details>
<summary>Claude Desktop</summary>

In Claude Desktop, open **Settings → Developer → Edit Config**, add the entry to your MCP configuration, and restart the app. Use the absolute path to your Node 22+ installation’s `npx` executable if the app can’t find it. [Claude Desktop setup guide](https://modelcontextprotocol.io/docs/develop/connect-local-servers).

```json
{
  "mcpServers": {
    "mynextjob": {
      "command": "npx",
      "args": ["-y", "mynextjob", "mcp"]
    }
  }
}
```

</details>

<details>
<summary>Codex</summary>

```sh
codex mcp add mynextjob -- npx -y mynextjob mcp
```

</details>

## Tools and workflow

```text
Your experience
├─ Search open roles → Check location and resume evidence
│  ├─ Have evidence → Practice the interview
│  └─ Have a gap → Plan a work sample → Practice the interview
└─ Explore adjacent teams → Review public research excerpts

Either path → Track applications and follow-ups (optional)
```

The CLI and MCP server run locally. Board search contacts public job sites, and your AI client may receive what you share with it. [Tool reference](https://github.com/1597-os/mynextjob/blob/main/docs/tools.md).

On Linux or macOS, set `MYNEXTJOB_DATA_DIR` to an absolute private directory to enable the local tracker. [Tracker setup](https://github.com/1597-os/mynextjob/blob/main/docs/pipeline.md).

## Local or hosted?

| | Local toolkit | [Hosted beta](https://mynextjob.work/jobos/start) |
|---|---|---|
| Where to start | Choose employer boards or bring a posting | Tell Claude your goals and work constraints |
| Company research | Compare public evidence you supply | Discover teams and inspect the reasons for each suggestion |
| Outreach | Prepare a work sample and track applications locally | Look up contacts with an active pass and track replies and interviews online |

Claude can draft a note. You decide whether to send it.

## Search benchmarks

Can we find ten relevant openings at ten different employers for each person? We tested ten scenarios on December 16, 2026.

| Internal experiment | Scenarios with all ten |
|---|---:|
| Replay of earlier search results | 2/10 |
| Assisted research with extra searches and full-description review | 8/10 |
| Separate search requiring international hiring evidence | 0/10 |

These experiments used different methods. The assisted result required extra research outside the app. We have yet to measure how often a new user gets ten matches in one search.

**Companies without a job posting.** We also tested whether an advisor could find teams worth approaching using product descriptions alone. Six of ten scenarios got ten accepted leads on the first pass. After multiple rounds of research and reviewer feedback, all ten did. [See how we graded the approaches](https://github.com/1597-os/mynextjob/blob/main/docs/benchmarks.md#company-discovery).

[Inspect the results by role and check the math](https://github.com/1597-os/mynextjob/blob/main/docs/benchmarks.md)

[Source](https://github.com/1597-os/mynextjob) · [Changelog](https://github.com/1597-os/mynextjob/blob/main/CHANGELOG.md)
