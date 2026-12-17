# Local application tracker in mynextjob

The tracker is disabled by default. On Linux or macOS, set
`MYNEXTJOB_DATA_DIR` in the Node process environment to an absolute path
inside a directory you control. mynextjob creates the data directory on the first
valid save. An existing directory must be owned by the current user and private
(use mode `0700`). Use a dedicated directory with trusted parent directories.

## Track from the terminal

Run these commands in a POSIX shell dedicated to trying the tracker.
The temporary directory keeps the fictional record separate from your own data.

```sh
export MYNEXTJOB_DATA_DIR="$(mktemp -d)"
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz track_application <<'JSON'
{
  "company": "Example Workshop",
  "role": "Sample Analyst",
  "stage": "saved",
  "note": "Review the sample brief",
  "followUp": "2028-02-29"
}
JSON
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz list_applications
```

For real records, set `MYNEXTJOB_DATA_DIR` to the same private location each
time, such as `"$HOME/.local/share/mynextjob-pipeline"`. If you used tracking
before the rename, keep pointing to your existing data directory to retain access
to those records.

## Track from an MCP client

Add `MYNEXTJOB_DATA_DIR` to the environment of the `mynextjob` server process. Use the same absolute private path for any client that needs to read your existing records. Replace the example path with a directory on the machine running Node. [Base MCP setup](quickstart.md#mcp-clients)

### Claude Desktop

In the existing `mynextjob` entry, add the `env` field beside `command` and `args`. Preserve entries for other servers.

```json
{
  "mcpServers": {
    "mynextjob": {
      "command": "npx",
      "args": ["-y", "https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz", "mcp"],
      "env": {
        "MYNEXTJOB_DATA_DIR": "/absolute/private/path/mynextjob-pipeline"
      }
    }
  }
}
```

### Claude Code

When registering the server, pass the tracker directory with `--env`. If the server already exists, update that registration in its current scope so there is one `mynextjob` entry.

```sh
claude mcp add --env "MYNEXTJOB_DATA_DIR=$HOME/.local/share/mynextjob-pipeline" --transport stdio mynextjob -- npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp
```

### Codex

Add the environment table below to your existing `mynextjob` configuration. Replace the path with an absolute path owned by your user.

```toml
[mcp_servers.mynextjob.env]
MYNEXTJOB_DATA_DIR = "/absolute/private/path/mynextjob-pipeline"
```

### Verify tracking

Restart the client to expose `track_application` and `list_applications`.
Ask it to save a fictional role at stage `saved`, then ask it to list the
records and confirm the stage and follow-up date. When updating a record, include
any note or follow-up date you want to keep. Saving a record changes only the
local tracker. Use one tracker per user.

## API

Both functions are synchronous exports from `src/pipeline.js`.

```js
import { listApplications, trackApplication } from './src/pipeline.js';

const application = trackApplication({
  company: 'Example Workshop',
  role: 'Sample Analyst',
  stage: 'saved',
  note: 'Review the sample brief',
  followUp: '2028-02-29',
});

const applications = listApplications({});
```

- `trackApplication` returns the saved record, including `updatedOn` as a UTC
  calendar day. Stages are `saved`, `applied`, `interview`, `offer`, and `closed`.
- Company and role are required, trimmed, and limited to 200 characters each.
  The tracker matches existing records by the lowercase form of both fields.
  Saving the same pair replaces the record, including its display spelling.
  Omit `note` or `followUp` to clear that field on a subsequent save.
- If supplied, `note` must contain 1 to 2,000 characters after trimming.
  `followUp` must be a valid date in `YYYY-MM-DD` format.
- `listApplications({})` returns an array ordered by latest update day, then by
  company and role. It returns an empty array for an unused store.
- Both functions throw when tracking is disabled or configuration, arguments,
  or storage are invalid. Tool arguments accept only the documented fields.

## Storage and privacy

The tracker writes one plaintext JSON file per company and role with mode
`0600`. Saves replace records atomically. If two saves target the same record,
the last replacement wins. The module makes no network calls, uses no
providers, and logs no application data. Keep notes free of personal data and
secrets. The calling MCP client receives the returned records.

Run the tracker tests with `node --test test/pipeline.test.js` or the full suite with `npm test`.
