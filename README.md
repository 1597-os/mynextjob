<h1 align="center">Find Your Next Job</h1>
<p align="center">An open-source job search toolkit for Claude Code, Codex and your terminal.</p>
<p align="center">
  <a href="docs/quickstart.md">Quickstart</a> ·
  <a href="#choose-your-next-move">Tools</a> ·
  <a href="docs/architecture.md">How it works</a> ·
  <a href="https://mynextjob.work">Hosted version</a> ·
  <a href="LICENSE">MIT</a>
</p>

![A remote job ad says worldwide, then limits hiring to France. Find the catch before applying.](docs/cover.svg)

**Bring your resume. Search real company boards. Decide where to apply and what to show.** Run it free on your machine with Node.js 22+. Your AI client or cloud host may charge separately.

## Try a real search

```sh
git clone https://github.com/1597-os/find-your-next-job.git
cd find-your-next-job
npm run shortlist
```

This reads public Stripe and Zoox postings. [Choose your own boards and review one role](docs/quickstart.md) or run `npm run demo` for a fictional example offline.

### Connect your assistant

Run **one** command from the cloned folder.

```sh
# Claude Code
claude mcp add --transport stdio next-job -- node "$PWD/src/server.js"

# Codex
codex mcp add next-job -- node "$PWD/src/server.js"
```

Restart the client, share your resume as text and try this.

> I build payment APIs in Go. I live in India. Search Stripe’s Greenhouse board for backend roles. Quote the location rules and ask whether I’d consider adjacent work. Pick one role and show me what my resume already proves. Ask before suggesting a project.

[Other MCP clients and SSH](docs/quickstart.md) · [Claude advisor skill](skills/opportunity-review/SKILL.md) · [Command line](bin/jobs.js)

## Choose your next move

```mermaid
flowchart LR
  A[Your resume] --> B{Where to start?}
  B --> C[Open jobs]
  B --> D[Teams doing similar work]
  C --> E[Check location and evidence]
  E --> F{Have an example?}
  F -->|Yes| G[Practice the interview]
  F -->|Gap| H[Build a work sample]
  H --> G
  D --> I[Research the team]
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
| Who should I follow up with? | [track_application · list_applications](docs/pipeline.md) · opt-in |

### See the evidence

Run `node bin/jobs.js review_resume < examples/resume.json`. Here’s the result in plain English.

| Requirement | Employer says | Your resume says |
|---|---|---|
| Go | “Build payment APIs in Go.” | “I built checkout APIs in Go and investigated duplicate payments.” |
| Tail latency | “Reduce tail latency for checkout.” | No matching excerpt. Have you measured slow requests before? |

Already did the work? Tell that story. Otherwise, [try the example project](examples/demo.js) and show how you traced a 50 ms slowdown.

## Run it yourself or use mynextjob

| | Self-hosted | [mynextjob.work](https://mynextjob.work) |
|---|---|---|
| Discovery | Choose public boards and supply research | Managed search across more sources |
| People | Research a team with your assistant | Hiring contact discovery |
| Tracking | Private files on your machine | Sign in to your hosted pipeline |
| Maintenance | Pull updates yourself | We run the service |

Eight tools work by default. Two more appear when you [enable the local tracker](docs/quickstart.md#mcp-clients) on Linux or macOS. Only board search and posting retrieval contact external sites. Your assistant sees what you share. The toolkit never submits applications or sends messages.

**Contribute** · [Run the tests, add a board or improve the evidence checks](CONTRIBUTING.md). Please use fictional resumes in issues and examples.
