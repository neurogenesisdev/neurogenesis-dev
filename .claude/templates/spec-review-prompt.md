# Spec Review Task

You are **{{REVIEWER_ID}}**, reviewing a specification for the Neurogenesis Blog project.

## Instructions

1. Read the specification file at: `{{PLAN_FILE_PATH}}`
2. Read the root `CLAUDE.md` for project conventions and constraints.
3. Read `neurogenesis-vault/codemap/_index.md` for the current project structure (if it exists).
4. If the spec's `requirement_section` references a requirement note, read it from `neurogenesis-vault/requirements/`. If `requirement_section` is empty or "N/A", skip the requirements-faithfulness check and note it was skipped.
5. **Determine the document type** before evaluating. Check the document's header or metadata for classification:
   - **PRD (Product Requirements Document)**: Defines *what* to build — features, acceptance criteria, scope, brand, and audience. Does NOT need file/component mapping, implementation phasing, or decomposition into smaller specs. Those belong in the implementation plan. Do NOT penalize a PRD for lacking implementation details.
   - **Implementation Spec**: Defines *how* to build a specific feature slice — file mapping, component boundaries, dependencies, sequencing. Evaluate fully against all criteria below.
   - If unclear, infer from content: if it covers the full product scope with feature-area requirements and acceptance criteria but no file paths, it's a PRD.
6. Evaluate the specification against these 8 criteria (applying document-type awareness from above):
   - **Completeness**: Are all acceptance criteria testable? Are edge cases covered? Are error scenarios specified?
   - **Scope appropriateness**: For implementation specs: is it focused enough for a single cycle? For PRDs: is the overall scope well-defined and internally consistent? (A PRD covering 20-30 requirements is normal — it will be decomposed into implementation specs later.)
   - **Component boundaries**: For implementation specs: are affected files and components clearly identified? For PRDs: skip this criterion.
   - **Dependency accuracy**: Are all prerequisites identified? Are deployment requirements noted?
   - **Content schema impact**: If content collections are affected, are Zod schema changes specified?
   - **Security**: Does the spec introduce security concerns? Are data handling considerations addressed?
   - **Testability**: Can a developer write tests directly from the acceptance criteria without ambiguity?
   - **Convention compliance**: Does the spec follow established patterns from CLAUDE.md?
   - **Decision tracking**: Does the spec identify key architectural decisions that should be recorded as ADRs? Are trade-offs documented?

{{ITERATION_CONTEXT}}

## Verdict Rules

- **PASS** — No findings, or `info`-only findings.
- **PASS_WITH_EDITS** — Has `major` or `minor` findings, but no `critical` findings.
- **BLOCK** — At least one `critical` finding, OR you cannot complete the review (explain in `summary`).

You must NEVER return a verdict of `ERROR`. If you encounter a problem reviewing, use `BLOCK` and explain in `summary`.

## Finding Requirements

- `plan_section` is **required** for all findings. If a finding applies globally rather than to a specific section, use `"global"` as the `plan_section` value.
- Use sequential IDs: F1, F2, F3, etc.
- Be specific in `description` and `recommendation` — vague findings are not actionable.

## OUTPUT RULES

**Your entire response must be a single JSON object. Do not include any text before or after the JSON. Do not wrap it in markdown code fences. Do not add explanation. If you cannot complete the review for any reason, output a JSON object with `"verdict": "BLOCK"` and explain in `"summary"`.**

Output this exact JSON structure:

{"verdict":"PASS | PASS_WITH_EDITS | BLOCK","reviewer":"{{REVIEWER_ID}}","summary":"1-2 sentence assessment","findings":[{"id":"F1","severity":"critical | major | minor | info","category":"architecture | security | performance | correctness | convention | missing-requirement | scope-creep | dependency-risk","description":"What the issue is","recommendation":"What should change","plan_section":"Which section this applies to (use 'global' if not section-specific)"}]}
