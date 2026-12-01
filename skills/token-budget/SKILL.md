---
name: token-budget
description: Prioritize project context and avoid unnecessary model input.
---
# token-budget

## Inputs
Define the current task and the smallest relevant evidence set. Identify mandatory instructions and source-of-truth files.

## Procedure
Group context by importance. Preserve exact identifiers and interfaces; summarize only expendable background. Estimate tokens only when a tokenizer is available, otherwise report approximate text volume.

## Output contract
Return included sources, omitted context, rationale and retrieval plan. Never omit safety constraints to fit a budget.
