# Build with us

Start with Node 22+ and run `npm test`. The default suite works offline. To check public boards too, use `BOARDS_LIVE_TEST=1 npm test`.

| Change | Start here | Check |
|---|---|---|
| New public board | [Adapter](src/boards.js) and [detail reader](src/posting.js) | Fixed HTTPS origin, bounded responses, safe links, failure diagnostics and offline fixtures |
| Misleading wording | [Evidence](src/evidence.js) and [location rules](src/international-evidence.js) | Add the failing sentence and an opposite case |
| Work sample | [Project templates](src/project.js) | Show synthetic inputs and a way to verify the result |
| New MCP tool | [Schemas and handlers](src/tools.js) | Add a [stdio test](test/workflow.test.js) and example JSON |

Use fictional examples. Never submit resumes, scraped listings, private contact details, access tokens or application records. Include the smallest reproduction, expected behavior and test results in your pull request. Check distribution rights before adding any third-party material.
