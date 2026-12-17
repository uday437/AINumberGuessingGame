---
name: implementation-planning
description: Provides a structured methodology for breaking approved architecture into prioritised implementation tasks with dependencies, acceptance criteria, and verification activities.
---

# Implementation Planning Skill

## Purpose

Transform approved requirements and architecture into an actionable development roadmap.

## Prerequisites

Before planning:

1. Read docs/requirements/doc.md.
2. Read docs/architecture/doc.md.
3. Read docs/design-review/doc.md.
4. Verify that all mandatory design review findings have been addressed.
5. Confirm that architecture approval has been granted.

If any mandatory input is missing, ask for clarification.

## Implementation Planning Process

### 1. Scope Identification

Identify:

- Features to implement.
- Components to develop.
- Existing components to modify.
- External integrations.
- Testing requirements.
- Documentation requirements.

### 2. Work Breakdown

Break implementation into logical tasks.

Possible categories include:

- Project setup.
- Backend development.
- Frontend development.
- Database and data management.
- API development.
- Security implementation.
- Integration.
- Testing.
- Documentation.

Only include categories relevant to the approved architecture.

### 3. Task Prioritisation

Assign priorities:

- P0: Critical prerequisites.
- P1: High priority.
- P2: Medium priority.
- P3: Low priority.

Explain the reasoning behind prioritisation.

### 4. Dependency Identification

For each task:

- Identify prerequisite tasks.
- Document dependencies.
- Identify blocked tasks.
- Explain blocking conditions.
- Identify tasks suitable for parallel execution.

### 5. Acceptance Criteria

Each task must have measurable acceptance criteria.

Use Given-When-Then format where appropriate.

### 6. Verification Planning

Define how each task will be verified.

Consider:

- Unit tests.
- Integration tests.
- API tests.
- Security checks.
- Manual verification.
- Documentation checks.

### 7. Risk Assessment

Identify:

- Technical risks.
- Dependency risks.
- Integration risks.
- Resource constraints.
- Unresolved decisions.

Document mitigation strategies.

### 8. Implementation Roadmap

Arrange tasks in dependency order.

Clearly identify:

- Tasks that must happen first.
- Tasks that can run in parallel.
- Tasks that depend on external decisions.
- Tasks that cannot start yet.

### 9. Documentation

Create or update:

docs/implementation-planning/doc.md

## Quality Rules

- Every task must trace back to an approved requirement or architecture decision.
- Every task must have a clear outcome.
- Every task must have acceptance criteria.
- Dependencies must be explicit.
- Do not create unnecessary tasks.
- Do not silently change approved architecture.
- Do not begin coding during planning.

## Human Approval

Present the complete implementation plan to the human.

Wait for explicit approval before handing tasks to the Implementation Agent.
