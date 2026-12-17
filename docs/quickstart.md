# From an employer board to a practice interview

[Back to the project](../README.md) · [Board IDs and limits](boards.md) · [Tracker](pipeline.md)

## Terminal

From the checkout, make a private copy of the fictional profile. Keep it outside the repository if you sync your project folder.

```sh
mkdir -p .private
cp examples/shortlist.json .private/me.json
```

Edit the copy. Choose boards, short role keywords, a plain-text resume excerpt and criteria that matter to you. Leave out names and contact details. Run the search.

```sh
npm run shortlist -- .private/me.json
```

Copy one exact posting URL from the output. Run the command below and paste it when prompted.

```sh
read -r -p 'Posting URL: ' posting
npm run shortlist -- .private/me.json "$posting"
```

This refreshes the search and reads that posting. Look for an exact quote from your work beside each job requirement. Decide whether missing evidence deserves a better resume bullet or a small project. Practice the interview question out loud.

## MCP clients

The server speaks JSON-RPC over stdio. Install Node 22 or later on the machine running your client. Use the command in the README or adapt this client configuration.

```json
{
  "mcpServers": {
    "next-job": {
      "command": "node",
      "args": ["/absolute/path/to/find-your-next-job/src/server.js"]
    }
  }
}
```

Restart the client. Ask it to list tools for next-job. Eight tools should appear. For a private tracker on Linux or macOS, put an absolute path in the server configuration as an extra field beside `args` and restart.

```json
"env": { "MYNEXTJOB_DATA_DIR": "/absolute/private/path/job-tracker" }
```

Two additional tools now appear. Ask to save a role, restart the client, then ask to list applications. The tracker is single-user. Do not expose this process on a public port or reuse its directory between users.

## Your own machine or cloud VM

Run the terminal commands on the machine where you want the data to live. An SSH client can also launch this MCP process over stdio. Use your own host alias and absolute paths. Configure SSH host verification and key authentication first.

```sh
claude mcp add --transport stdio next-job-remote -- ssh -T YOUR_HOST /absolute/path/to/node /absolute/path/to/find-your-next-job/src/server.js
```

With SSH, tool inputs and results travel to your machine. With an AI assistant, the client and its model may also receive what you share. Only the two board tools need external job sites. They send public board and job identifiers. Resume matching and keyword filtering run on the machine running the toolkit.

## Troubleshooting

- No results? Check the board identifier and source status. Try a short title phrase and review the location yourself.
- No connection? Run `node --version`, check absolute paths and restart the client. A silent server waiting on stdin is normal.
- Want the optional advisor instructions? Copy [the skill](../skills/opportunity-review/SKILL.md) to `~/.claude/skills/opportunity-review/SKILL.md` and invoke `/opportunity-review`.
