# Get started with mynextjob

mynextjob is an open-source job search toolkit built by 1597. For v0.4.0, install Node.js 22 or later with npm and run mynextjob from any directory with `npx` and the pinned GitHub archive. The local toolkit is free to run. Your AI client, model provider or cloud host may charge separately. [Hosted version at mynextjob.work](https://mynextjob.work)

[GitHub repository](https://github.com/1597-os/mynextjob) · [Tool reference](tools.md) · [Local tracker](pipeline.md)

## Terminal

```sh
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz --version
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz demo
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz shortlist
```

The first run downloads the v0.4.0 archive from GitHub. The demo compares fictional roles without contacting job boards. The shortlist searches public Stripe and Zoox boards and reports any partial or unavailable sources.

Try a resume review with the fictional JSON below. This example uses a POSIX shell and requires no checkout or input file.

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

For custom board searches, choose one to five Greenhouse or Lever board slugs and up to 12 search phrases. The search returns up to 20 listings across those boards. Copy a result's exact `url` into `get_board_job`, then use its `listing` with `review_resume` or `prepare_interview`. [Board search and posting examples](boards.md)

## MCP clients

The stdio launch command is `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp`. The client starts the process and communicates over stdin and stdout. Keep the server configuration and tracker data private. mynextjob needs no API key. Your client or its model provider can receive inputs and tool results you share.

### Claude Code

```sh
claude mcp add --transport stdio mynextjob -- npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp
```

Open a Claude Code session and run `/mcp` to check the connection. [Claude Code MCP documentation](https://code.claude.com/docs/en/mcp)

### Claude Desktop

Open **Settings** → **Developer** → **Edit Config**. Add the `mynextjob` entry under `mcpServers` in `claude_desktop_config.json`, preserving any existing entries. Fully quit and reopen Claude Desktop after saving. [Claude Desktop local MCP setup](https://modelcontextprotocol.io/docs/develop/connect-local-servers)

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

If the app cannot find `npx`, give it the absolute launcher path or ensure Node.js and npm are on the app's PATH. On native Windows, if launching `npx` directly fails, use `"command": "cmd"` with `"args": ["/c", "npx", "-y", "https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz", "mcp"]`. [MCP launcher troubleshooting](https://code.claude.com/docs/en/mcp)

### Codex

```sh
codex mcp add mynextjob -- npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp
codex mcp list
```

Or add this section to your local Codex configuration. Edit an existing `mcp_servers.mynextjob` section in place.

```toml
[mcp_servers.mynextjob]
command = "npx"
args = ["-y", "https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz", "mcp"]
```

Open a new Codex session and run `/mcp` to see the server. [Codex MCP documentation](https://developers.openai.com/codex/mcp)

### Verify the tools

Ask the client to list tools for `mynextjob`. Eight tools are available by default. Set `MYNEXTJOB_DATA_DIR` in the server process environment and restart the client to enable `track_application` and `list_applications`. [Tracker setup for each client](pipeline.md#track-from-an-mcp-client)

## Development checkout

```sh
git clone https://github.com/1597-os/mynextjob.git
cd mynextjob
npm test
npm run demo
node bin/mynextjob.js review_resume < examples/resume.json
```

For MCP development, register the command `node` with the absolute path to the checkout's `src/server.js` as its sole argument. To test the CLI outside the checkout with your local build, run `npm link` from the repository and use `mynextjob` on your PATH.

To customize the checkout’s shortlist workflow, edit a copy of the profile. Make a private copy of the fictional profile and edit its boards, keywords, resume excerpt and criteria. Leave out names and contact details. Keep the file outside the checkout if you sync the project folder.

```sh
mkdir -m 700 -p .private
if [ ! -e .private/me.json ] && [ ! -L .private/me.json ]; then
  cp examples/shortlist.json .private/me.json
fi
npm run shortlist -- .private/me.json
```

When you find a role, paste its exact URL at the prompt to review that posting.

```sh
printf 'Posting URL: '
IFS= read -r posting
npm run shortlist -- .private/me.json "$posting"
```

The review shows what the posting asks for, what your resume supports and what to practice. If evidence is missing, check whether you have a real example before considering a proposed work sample.

## Optional mynextjob advisor skill

For Claude Code, copy the mynextjob advisor skill from the checkout and invoke `/opportunity-review` after connecting the `mynextjob` MCP server. [Skill source](../skills/opportunity-review/SKILL.md)

```sh
mkdir -p "$HOME/.claude/skills/opportunity-review"
cp -i skills/opportunity-review/SKILL.md "$HOME/.claude/skills/opportunity-review/SKILL.md"
```

## Run MCP over SSH

Install Node.js 22 or later and npm on the remote machine. Use your own SSH host alias and configure SSH host verification first. Replace the example alias and the path to `npx` with values from the remote machine.

```sh
claude mcp add --transport stdio mynextjob -- ssh -T YOUR_HOST /absolute/path/to/npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp
```

Tool inputs and results travel over SSH. The two board tools send public board and job identifiers to the board providers. Resume matching and keyword filtering run where the server runs. If you enable tracking, set `MYNEXTJOB_DATA_DIR` on that machine. The remote host may charge for usage.

## Troubleshooting

- For empty searches, check the board identifier and diagnostic status. Try a short title phrase and review the location yourself.
- If GitHub returns a 404 for the archive, check that the `v0.4.0` tag is available in the repository.
- For MCP connection issues, check `node --version` and `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz --version` on the machine launching the server. Restart the client after changing its configuration. A silent server waiting on stdin is normal.
