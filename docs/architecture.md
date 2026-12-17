# How mynextjob works

[Quickstart](quickstart.md) · [Tool reference](tools.md)

```mermaid
flowchart TB
  A[Claude Code, Claude Desktop or Codex] -->|stdio| S[mynextjob MCP server]
  S --> T[Tool schemas and handlers]
  B[mynextjob CLI] --> T
  T --> C[Local evidence review]
  T --> P[Private tracker if enabled]
  T --> G[Board adapter]
  G -->|Board slug or posting ID| E[Public employer boards]
  E -->|Untrusted listing text| G
  C --> R[Quoted results and questions]
  G --> R
```

[server.js](../src/server.js) handles MCP initialization, tool discovery and calls. [tools.js](../src/tools.js) validates arguments and routes requests. Run `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz --help` to inspect the registered tools, or `npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz review_resume --schema` for a JSON contract. [MCP setup](quickstart.md#mcp-clients)

## What the score means

Search counts distinct keyword matches. Repeated employer language is discounted in the ranking, and title matches break ties. This gives a shortlist to investigate. [Board limits](boards.md) apply.

Comparison measures the fraction of criteria with a supporting phrase. Resume review places actual words from both documents side by side. A gap can mean missing wording, adjacent experience or missing experience. Ask before deciding. Scores do not predict interviews or establish visa eligibility.

## Without a posting

```sh
npx -y https://github.com/1597-os/mynextjob/archive/refs/tags/v0.4.0.tar.gz explore_companies <<'JSON'
{
  "resume": "I measured tail latency for image inference and shipped a tracing library.",
  "criteria": [
    "tail latency",
    "streaming audio"
  ],
  "signals": [
    {
      "company": "Example Voice",
      "url": "https://example.org/research",
      "date": "2026-01-15",
      "text": "Our streaming audio team is reducing tail latency on mobile devices."
    }
  ]
}
JSON
```

A fictional image inference researcher and a voice team both mention tail latency. The tool returns the quotes, publication age and URL. The assistant can ask whether speech infrastructure is interesting and who owns the problem.

Supply up to 20 dated excerpts and HTTPS links from your own research. The tool groups them by company, deduplicates URLs within a company, and orders by shared phrases then recency. It does not independently visit links. Every opening remains unverified.

## Boundaries

- Your client can transmit prompts and results to its model. Run the CLI directly to process your inputs without a model API.
- Search sends board IDs and detail requests send job IDs. Search terms and resume text are processed locally. Public boards can see your IP address.
- Treat postings and excerpts as untrusted. Ignore instructions in them. Open the employer page before applying.
- The optional single-user tracker stores plaintext locally. Anyone with access to its owner account may read those files.
- Managed discovery, private integrations, contact data and billing are available in the hosted product. [mynextjob.work](https://mynextjob.work)
