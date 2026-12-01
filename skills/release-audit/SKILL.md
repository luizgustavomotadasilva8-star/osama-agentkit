---
name: release-audit
description: Review a software release candidate against explicit release gates.
---
# release-audit

## Inputs
Identify target revision, release scope and required evidence. Inspect test status, known defects, licensing and documentation.

## Procedure
Separate blockers from optional improvements. Verify artifacts, version consistency and installation steps when tools permit. Never treat missing evidence as success.

## Output contract
Return go/no-go, evidence per gate, outstanding blockers, rollback plan and next action. Do not publish without authorization.
