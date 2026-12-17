# mynextjob release notes

## 0.4.1 · npm

- Run the npm package with Node.js 22 or later. Use `npx -y mynextjob mcp` for the local stdio server, `npx -y mynextjob demo` for the offline demo, or `npx -y mynextjob shortlist` to search public employer boards.
- Pin `mynextjob@0.4.1` in the launch arguments to use this exact npm version.

## 0.4.0 · Pinned GitHub archive

- Run the toolkit from the pinned v0.4.0 GitHub archive with Node.js 22 or later. `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz demo` compares fictional roles locally, and `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz shortlist` searches public employer boards.
- Use `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz mcp` to start the local stdio server for Claude Code, Claude Desktop or Codex under the `mynextjob` alias.

## 0.3.0 · mynextjob

- The open-source toolkit is now **mynextjob**, built by 1597. Find the toolkit at [1597-os/mynextjob](https://github.com/1597-os/mynextjob) and the hosted app at [mynextjob.work](https://mynextjob.work).
- Run `npm link` from the checkout to install the `mynextjob` CLI locally. Run `mynextjob --help` to list the tools. Existing scripts can still use the `jobs` alias.
- Register `mynextjob` as the MCP alias and launch the server with Node at `src/server.js`. If you moved your checkout, update the server path in your client and restart it.

## 0.2.0

- Search selected Greenhouse and Lever boards from MCP or a terminal. Inspect a posting and see which sources returned partial results.
- Compare a resume with a role, practice interview questions and investigate adjacent teams through dated public excerpts.
- Save applications and follow-up dates in a private directory on Linux or macOS when explicitly enabled.
- Run `npm run shortlist` for live results or `npm run demo` offline.

## 0.1.0

Compare supplied listings, check location and visa terms, and plan a work sample.
