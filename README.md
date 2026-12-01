# OSAMA AgentKit
Experimental local toolkit for reusable AI agent skills. The proposed 0.2.0 includes ten workflow documents, a structural validator and project-local installation for Claude Code and Codex. No paid API is required for these local operations.
## Quick start
Node.js 22+ and npm:
```sh
npm install
npm test
node dist/cli.js skills list
node dist/cli.js validate --json
node dist/cli.js install codex project-architect /path/to/project --dry-run
```
Run from the AgentKit root. See [installation instructions](docs/install.md) for install, doctor and remove commands.
## Scope
Selected naming and metadata rules follow https://agentskills.io/specification. Validation is not full conformance or security certification. Installation is single-file, project-local, and non-overwriting. Actual provider discovery and agent output quality remain unverified.
See [architecture](docs/architecture.md), [Portuguese README](README.pt-BR.md), [evaluation cases](examples/evaluation-cases.md) and [contributing](CONTRIBUTING.md). No adoption metrics are claimed. AI-assisted changes require maintainer review.

## Evaluation
See [paired benchmark protocol](docs/benchmark.md). No measured agent results yet.

## Try the local demo
Run `npm run demo` in the development checkout. See [first-use guide](docs/first-use.md). Honest feedback and reproducible bug reports are welcome. The demo does not invoke AI agents.
