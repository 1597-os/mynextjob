# Get started with mynextjob

mynextjob is an open-source job search toolkit built by 1597. The local toolkit runs with Node.js 22 or later. [Hosted version at mynextjob.work](https://mynextjob.work)

[GitHub repository](https://github.com/1597-os/mynextjob) · [Tool reference](tools.md) · [Local tracker](pipeline.md)

## Terminal

```sh
git clone https://github.com/1597-os/mynextjob.git
cd mynextjob
node bin/mynextjob.js --help
node bin/mynextjob.js review_resume < examples/resume.json
```

The resume example is fictional and runs offline. Run `npm run demo` to compare two fictional roles, inspect location terms, and see a work sample and interview drills.

To use the shorter `mynextjob` command, link it from the checkout.

```sh
npm link
mynextjob review_resume < examples/resume.json
```

## Search public boards and review a role

```sh
node bin/mynextjob.js search_boards < examples/search.json
```

This searches the public Stripe and Zoox boards for a sample phrase. Choose your own Greenhouse or Lever board slugs and search phrases. A search accepts one to five boards and up to 12 phrases and returns up to 20 listings across the boards. Check the diagnostics for partial results or unavailable boards. [Board IDs and limits](boards.md)

To read a role, copy a result's exact `url` into the JSON input for `get_board_job`. Use its `listing` with `review_resume` or `prepare_interview`. [Read one posting](boards.md#read-one-posting)

The shortlist example combines these steps. Make a private copy of the fictional profile and edit its boards, keywords, resume excerpt and criteria. Leave out names and contact details. Keep the file outside the checkout if you sync the project folder.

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

## MCP clients

Run the command for your client from the checkout. The `mynextjob` server uses stdio and starts with `node src/server.js`.

```sh
# Claude Code
claude mcp add --transport stdio mynextjob -- node "$PWD/src/server.js"

# Codex
codex mcp add mynextjob -- node "$PWD/src/server.js"
```

For clients that use an `mcpServers` configuration, use the checkout's absolute path.

```json
{
  "mcpServers": {
    "mynextjob": {
      "command": "node",
      "args": ["/absolute/path/to/mynextjob/src/server.js"]
    }
  }
}
```

Restart the client and ask it to list tools for `mynextjob`. Eight tools are available by default. To enable `track_application` and `list_applications`, add `MYNEXTJOB_DATA_DIR` to the server environment and restart. [Tracker setup and examples](pipeline.md)

## Optional mynextjob advisor skill

For Claude Code, copy the mynextjob advisor skill from the checkout and invoke `/opportunity-review` after connecting the `mynextjob` MCP server. [Skill source](../skills/opportunity-review/SKILL.md)

```sh
mkdir -p "$HOME/.claude/skills/opportunity-review"
cp -i skills/opportunity-review/SKILL.md "$HOME/.claude/skills/opportunity-review/SKILL.md"
```

## Run MCP over SSH

Use your own SSH host alias and absolute paths on the remote machine. Configure SSH host verification and key authentication first.

```sh
claude mcp add --transport stdio mynextjob -- ssh -T YOUR_HOST /absolute/path/to/node /absolute/path/to/mynextjob/src/server.js
```

Tool inputs and results travel over SSH. The MCP client and its model may also receive what you share. The two board tools send public board and job identifiers to the board providers. Resume matching and keyword filtering run where the server runs. If you enable tracking, the tracker writes to the configured directory on that machine.

## Troubleshooting

- For empty searches, check the board identifier and diagnostic status. Try a short title phrase and review the location yourself.
- For MCP connection issues, run `node --version`, check absolute paths and restart the client. A silent server waiting on stdin is normal.
