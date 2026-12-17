<h1 align="center">mynextjob</h1>
<p align="center">An open-source job search toolkit for Claude Code, Codex and your terminal. Built by 1597.</p>
<p align="center">
  <a href="#quickstart">Quickstart</a> ·
  <a href="#choose-your-next-move">Tools</a> ·
  <a href="docs/architecture.md">How it works</a> ·
  <a href="https://mynextjob.work">Hosted app</a> ·
  <a href="LICENSE">MIT</a>
</p>

![mynextjob helps you spot details like a remote posting that limits hiring to France.](docs/cover.svg)

**Find open roles, check where you can work, and connect each requirement to something you’ve done.** mynextjob searches public Greenhouse and Lever boards you choose and helps you turn a shortlist into interview practice or a focused work sample.

## Quickstart

The local toolkit is free to run. Your AI client or hosting provider may charge separately.

Use Node.js 22 or later. Clone the [mynextjob 0.3.0 toolkit](https://github.com/1597-os/mynextjob) and link the CLI locally.

```sh
git clone https://github.com/1597-os/mynextjob.git
cd mynextjob
npm link
mynextjob --help
```

Try the CLI with a fictional resume, then search public Stripe and Zoox postings.

```sh
mynextjob review_resume < examples/resume.json
npm run shortlist
```

Run `npm run demo` for a complete offline example, or [choose your own boards and review one role](docs/quickstart.md#search-public-boards-and-review-a-role).

### Connect Claude Code or Codex

Run the command for your client from the cloned folder. Both register a local MCP server named `mynextjob` and launch it with Node over stdio. [Claude Code MCP setup](https://code.claude.com/docs/en/mcp) · [Codex MCP setup](https://developers.openai.com/codex/mcp)

```sh
# Claude Code
claude mcp add --transport stdio mynextjob -- node "$PWD/src/server.js"

# Codex
codex mcp add mynextjob -- node "$PWD/src/server.js"
```

Restart the client and try this example prompt.

> I build payment APIs in Go and live in India. Search Stripe’s Greenhouse board for backend roles. Quote the location rules for any promising role and flag anything unclear. Compare one role with my resume excerpt below. Ask about work I’ve already done before suggesting a project.
>
> I built checkout APIs in Go and investigated duplicate payments.

For other MCP clients, use `node` as the command, pass the absolute path to `src/server.js` as its argument, and set the alias to `mynextjob`. [Claude advisor skill](skills/opportunity-review/SKILL.md) · [Local tracker setup](docs/quickstart.md#mcp-clients)

## Choose your next move

```mermaid
flowchart LR
  A[Your experience] --> B{Where to start?}
  B --> C[Search open roles]
  B --> D[Explore adjacent teams]
  C --> E[Check location and resume evidence]
  E --> F{Have a relevant example?}
  F -->|Yes| G[Practice the interview]
  F -->|Gap| H[Plan a work sample]
  H --> G
  D --> I[Review public research excerpts]
  I --> J[Track next steps]
  G --> J
```

| Your question | MCP tools |
|---|---|
| Who has an opening? | [search_boards · get_board_job](docs/boards.md) |
| Who works on problems like mine? | [explore_companies](docs/architecture.md#without-a-posting) |
| Can I work from here? Which role fits? | [check_work_location · compare_opportunities](docs/tools.md) |
| What can I prove? | [review_resume · prepare_interview](docs/resume.md) |
| What could I build this weekend? | [plan_project](docs/tools.md#plan-a-project) |
| Who should I follow up with? | [track_application · list_applications](docs/pipeline.md) (opt-in) |

### See the evidence

The fictional resume review in the quickstart compares each requirement with the evidence you supplied.

| Requirement | Employer says | Your resume says |
|---|---|---|
| Go | “Build payment APIs in Go.” | “I built checkout APIs in Go and investigated duplicate payments.” |
| Tail latency | “Reduce tail latency for checkout.” | No matching excerpt. Have you measured slow requests before? |

If you’ve done the work, describe what you measured and changed. If you need a work sample, use [the demo](examples/demo.js) to see how a project can address a gap.

## Open toolkit and hosted app

- **Open toolkit.** Run the MIT-licensed CLI and MCP server on your own machine. Search selected employer boards, review evidence from your resume, practice interviews and optionally save follow-ups locally.
- **Hosted app.** Use [mynextjob.work](https://mynextjob.work) for managed job discovery, hiring contacts and a hosted application pipeline.

Eight tools are available by default. [Enable the local tracker](docs/quickstart.md#mcp-clients) on Linux or macOS to add two more. Board search and posting retrieval contact external job sites. If you use an MCP client, your assistant can see the information you share with it. The toolkit leaves applications and outreach in your hands.

**Contribute** · [Run the tests, add a board or improve the evidence checks](CONTRIBUTING.md). Use fictional resumes in issues and examples.
