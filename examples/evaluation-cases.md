# Manual evaluation protocol
These are proposed tasks, not benchmark results. Run each task with and without the skill using the same agent, model settings, input and tools. Preserve sanitized outputs and record date, version, repetitions and failures. Score each listed check as pass/fail with evidence. Do not publish private client data.
| Skill | Example input | Observable checks |
|---|---|---|
| project-architect | A bakery wants a static catalog and WhatsApp orders | Constraints, non-goals, acceptance criteria |
| visual-direction | Local gym with orange brand color | Color roles, typography, mobile hierarchy, evidence |
| anti-generic-ui | Three identical marketing cards and vague headline | Concrete issue, user impact, alternative |
| responsive-audit | 320px and 1280px layout snapshots | Overflow evidence, viewport, retest |
| accessibility-audit | Icon-only button and low-contrast text | Finding, reference, manual check |
| code-review | Small JS app with user-controlled HTML | Evidence, severity, safe remediation |
| context-handoff | Partial implementation with one unresolved bug | Known state, commands, uncertainty |
| token-budget | Large repo with one failing unit test | Relevant files, context budget, omitted material |
| agent-orchestrator | Parallel UI and data changes | Dependencies, ownership, conflict prevention |
| release-audit | Release candidate with failing test | Gate result, blocker, evidence |
