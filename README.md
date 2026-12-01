# OSAMA AgentKit
Early-stage local toolkit for inspecting reusable agent skills. Version 0.1.0 is a foundation prototype, not a production framework. No paid API is required for local validation.

## Quick start
Requires Node.js 22+ and npm. From the repository root:
```sh
npm install
npm test
node dist/cli.js skills list
node dist/cli.js validate
```
The validator checks the directory name, simple front matter fields and nonempty instructions. It does not evaluate agent output, parse general YAML or guarantee compatibility with any AI provider. No provider adapters are implemented yet.

See [architecture](docs/architecture.md), [Portuguese README](README.pt-BR.md) and [contributing](CONTRIBUTING.md). No adoption or impact metrics are claimed. AI-assisted implementation should be reviewed by maintainers before release.
