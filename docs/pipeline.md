# Local application tracker

The tracker is disabled by default. To enable it on a POSIX system, set
`MYNEXTJOB_DATA_DIR` in the Node 22 process environment to an absolute path
inside a directory you control. For example, set it to
`"$HOME/.local/share/mynextjob-pipeline"` when launching the MCP host. The
tracker creates the directory on the first valid save. An existing data
directory must be owned by the current user and private (use mode `0700`).
Use a dedicated directory whose parent directories are trusted.

## API

Both functions are synchronous exports from `src/pipeline.js`.

```js
import { listApplications, trackApplication } from './src/pipeline.js';

const application = trackApplication({
  company: 'Example Workshop',
  role: 'Sample Analyst',
  stage: 'applied',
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
secrets. The calling MCP client receives
the returned records.

Run the tracker and existing tests together with
`node --test test/checks.js test/pipeline.test.js`.
