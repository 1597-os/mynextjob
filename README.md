# mynextjob

**Find roles you can take and walk into the interview with proof.**

Free, open-source toolkit by 1597. Requires Node.js 22 or later.

[Hosted app](https://mynextjob.work) · [Quickstart](#quickstart) · [Tools and workflow](#tools-and-workflow) · [MIT license](https://github.com/1597-os/mynextjob/blob/main/LICENSE)

## Quickstart

Connect Claude Code using the pinned v0.4.0 GitHub archive.

```sh
claude mcp add --transport stdio mynextjob -- npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp
```

Try this in Claude Code.

> Search Stripe’s Greenhouse board for backend roles. Quote any location restrictions on a promising role and flag anything unclear. Compare the role with this resume excerpt and give me one interview question to practice.
>
> I built checkout APIs in Go and investigated duplicate payments.

## See what changes

Two fictional roles from the demo.

| Role | Exact wording | What to ask or do |
|---|---|---|
| Platform engineer | “Remote worldwide. We hire only in France.” | Ask the recruiter to confirm where they can hire before applying. |
| Payments engineer | “You can work from anywhere in the world.” “Build payment APIs in Go.” “Reduce tail latency for checkout.” | Practice explaining your work on Go checkout APIs and how you’d investigate slow requests. |

![mynextjob v0.4.0 by 1597 and an example listing with a France-only hiring restriction](https://raw.githubusercontent.com/1597-os/mynextjob/main/docs/cover.svg)

## Run in your terminal

```sh
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz demo
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz shortlist
```

`demo` runs the fictional comparison locally. `shortlist` searches public Stripe and Zoox postings. [Choose your own boards](https://github.com/1597-os/mynextjob/blob/main/docs/boards.md).

## Other MCP clients

<details>
<summary>Claude Desktop</summary>

In Claude Desktop, open **Settings → Developer → Edit Config**, add the entry to your MCP configuration, and restart the app. Use the absolute path to your Node 22+ installation’s `npx` executable if the app can’t find it. [Claude Desktop setup guide](https://modelcontextprotocol.io/docs/develop/connect-local-servers).

```json
{
  "mcpServers": {
    "mynextjob": {
      "command": "npx",
      "args": ["-y", "https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz", "mcp"]
    }
  }
}
```

</details>

<details>
<summary>Codex</summary>

```sh
codex mcp add mynextjob -- npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp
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

Use the hosted app for managed job search, hiring contacts, and an application pipeline. [mynextjob.work](https://mynextjob.work)

[Source](https://github.com/1597-os/mynextjob) · [Changelog](https://github.com/1597-os/mynextjob/blob/main/CHANGELOG.md)
