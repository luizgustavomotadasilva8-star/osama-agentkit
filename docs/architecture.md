# Architecture / Arquitetura
0.2.0 proposal: CLI -> local inspector -> YAML parser -> text/JSON findings; CLI -> install module -> provider-specific project directory.
The validator checks selected Agent Skills rules plus local constraints, not full conformance. The installer supports single-file skills in existing projects, refuses overwrites, and records a checksum for conservative removal. It does not execute instructions or call agents. Assumes trusted local filesystem without concurrent mutation; not a sandbox.
Reference: https://agentskills.io/specification
See [installation](install.md). Future: runtime smoke tests, richer metadata validation, supporting files and benchmark evidence.
Exit codes: 0 success; 1 findings or operational failure; 2 unsupported command.
