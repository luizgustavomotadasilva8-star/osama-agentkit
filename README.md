# OSAMA AgentKit
Experimental local toolkit for inspecting reusable AI agent skills. The proposed 0.2.0 version includes ten workflow documents and a structural validator. It requires no paid API for local inspection.
## Quick start
Node.js 22+ and npm:
```sh
npm install
npm test
node dist/cli.js skills list
node dist/cli.js validate
node dist/cli.js validate --json
```
Run from the project root. The JSON command returns names, findings and valid; exit 1 signals findings or an operational failure. Exit 2 signals an unsupported command.
## Scope
Selected naming and metadata rules follow https://agentskills.io/specification. Validation does not prove full conformance, security or agent output quality. The ten skills are workflow instructions, not autonomous software agents. Provider integration and real-agent evaluation remain unverified.
See [architecture](docs/architecture.md), [Portuguese README](README.pt-BR.md), [evaluation cases](examples/evaluation-cases.md) and [contributing](CONTRIBUTING.md). No adoption metrics are claimed. AI-assisted changes require maintainer review.
