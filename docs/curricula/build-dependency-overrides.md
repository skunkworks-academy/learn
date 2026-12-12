# Build dependency security overrides

The 12 December 2026 audit of the inherited dependency graph reported 36 affected package entries, including transitive propagation from five vulnerable roots. This is a dependency-graph result, not evidence of exploitation or a claim that a static Pages build serves a Node development server.

Exact overrides select patched versions without downgrading Docusaurus:

| Package | Pinned override | Advisory example |
| --- | --- | --- |
| css-what | 8.1.0 | https://github.com/advisories/GHSA-4x64-245j-54h4 |
| serialize-javascript | 7.1.3 | https://github.com/advisories/GHSA-m5mm-p8h7-m29v |
| tinypool | 2.1.2 | https://github.com/advisories/GHSA-85c8-ppgw-ccpr |
| uuid | 11.1.1 | https://github.com/advisories/GHSA-w5hq-g745-h8pq |
| websocket-driver | 0.8.3 | https://github.com/advisories/GHSA-mxfr-rg9v-vp3c |

The CSS parser and worker dependencies cross major versions and need the current Node runtime. The declared minimum is raised to Node 22.12.0; CI already selects Node 22. The full production build and policy/built-page tests passed with the overrides, and the follow-up production dependency audit reported zero vulnerabilities. Browser checks cover the generated pages and canonical React-safe shell. Recheck when Docusaurus adopts compatible patched dependencies, then remove redundant overrides after equivalent validation.

`npm run validate:security` fails on known high/critical production-dependency advisories and runs as part of the shared `validate` command used by quality and Pages builds. The public output is static; do not expose the Docusaurus development server as a production service.
