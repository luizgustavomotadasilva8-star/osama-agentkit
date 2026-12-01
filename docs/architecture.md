# Architecture / Arquitetura
0.2.0 proposal: CLI -> local inspector -> YAML front matter parser -> structural findings -> text or JSON output.
The validator checks selected Agent Skills rules (directory naming, name match, description type and length), plus local safety constraints and nonempty instructions. It is not a full conformance checker. YAML aliases are not expanded into JS objects. The inspector does not execute skill instructions, run external models, install skills, or orchestrate agents. Do not use it as a security sandbox.
Reference: https://agentskills.io/specification
Future: provider adapters, richer metadata validation, real-agent evaluation and benchmark evidence.
Exit codes: 0 valid; 1 findings or operational failure; 2 unsupported command.
