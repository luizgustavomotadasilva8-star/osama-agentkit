---
name: code-review
description: Review proposed software changes for correctness, security and maintainability.
---
# code-review

## Inputs
Read the changed code and relevant surrounding contracts. Record what tests and dependencies are available.

## Procedure
Prioritize reproducible correctness defects, unsafe input handling, secret exposure and regression risks. Avoid speculative findings. Suggest minimal fixes with tests.

## Output contract
Return severity, file and line when known, evidence, impact, remediation and test. State whether tests ran.
