![mynextjob Community. Which job is worth your weekend? The example listing says remote worldwide, then limits hiring to France.](docs/cover.svg)

<p align="center">
  <a href="#try-it-in-your-terminal"><b>Run the demo</b></a> ·
  <a href="#connect-your-assistant">Connect Claude</a> ·
  <a href="docs/tools.md">Tool reference</a> ·
  <a href="https://mynextjob.work">Find live jobs</a>
</p>

# mynextjob Community

**Paste two job listings. Find the catch. Pick one thing worth building.**

Give your AI assistant the work you want to do and the places you can work from. These three local MCP tools pull out the employer’s exact words, flag restrictions and suggest a work sample you can show in an interview.

## Try it in your terminal

With **Node.js 22+** and Git, run the example offline after cloning. No install, account, API key or AI subscription required.

```sh
git clone https://github.com/1597-os/mynextjob-community.git
cd mynextjob-community
npm run demo
```

### One search, two very different roles

Imagine you work in Go, live in India and want to improve checkout performance. Both fictional jobs say remote. Here’s what the [runnable example](examples/demo.js) finds.

| | Payments engineer | Platform engineer |
|---|---|---|
| What matches? | Go and tail latency | Go only |
| Where can I work? | “You can work from anywhere in the world.” | “We hire only in France.” |
| Visa sponsorship | Unstated | Explicitly unavailable |
| Where to spend time | Look at the checkout problem | Check the location limit before applying |

**Already worked on slow checkouts?** Bring a concrete example of what you changed and how you measured it. If you need a work sample, the demo proposes a latency benchmark. Add 50 ms to processing time and show whether your trace identifies the right bottleneck.

## Connect your assistant

From the cloned folder, add the server to Claude Code.

```sh
claude mcp add --transport stdio opportunity-workbench -- node "$PWD/src/server.js"
```

For other MCP clients, use `node` as the command and the absolute path to `src/server.js` as its argument. The server waits for messages on stdin. You can also install the [optional Claude skill](skills/opportunity-review/SKILL.md) using the [skill setup guide](https://code.claude.com/docs/en/skills).

Paste the listings with a request like this.

> I’m based in India and work on payments. Which roles mention Go and latency? Quote any restrictions on where I can work. Ask what I’ve already shipped before suggesting a weekend project.

## What’s in the box

| Tool | What you get |
|---|---|
| [compare_opportunities](docs/tools.md#compare-opportunities) | Compare up to 12 listings against your criteria, with supporting quotes and gaps. |
| [check_work_location](docs/tools.md#check-sponsorship-and-remote-restrictions) | Surface sponsorship offers, conditions, refusals and conflicting remote terms. |
| [plan_project](docs/tools.md#plan-a-project) | Turn one requirement into a project with sample data, a validation check and a demo plan. |

These tools use English phrase matching. A score measures phrase coverage. It cannot predict an interview or determine visa eligibility. Check conflicting terms with the employer.

### What stays local?

The [MCP server](src/server.js) processes supplied text in memory. It makes no network requests, saves no inputs and sends no messages. Your AI client still receives the text you share. Check its data settings before pasting personal information.

The [hosted product](https://mynextjob.work) handles live job discovery, company research and hiring contacts separately. This repository contains the complete local toolkit. The hosted backend is private.

## Help catch the next misleading listing

Found a phrase that fools the checker? [Open an issue](https://github.com/1597-os/mynextjob-community/issues/new) with a fictional sentence, what you expected and what you got. Leave out names, resumes and contact details.

Run `npm test` to exercise the [offline tests](test/checks.js), including calls through the MCP server. See the [tool reference](docs/tools.md) for input formats and limits.

[MIT license](LICENSE) · [Model Context Protocol](https://modelcontextprotocol.io/)
