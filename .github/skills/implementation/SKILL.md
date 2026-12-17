---
name: implementation
description: Provides a disciplined software implementation workflow covering code analysis, task execution, coding standards, testing, and implementation reporting.
---

# Software Implementation Skill

## Purpose

Guide the Implementation Agent in executing approved development tasks safely and consistently.

## Prerequisites

Before implementation:

1. Read docs/requirements/doc.md.
2. Read docs/architecture/doc.md.
3. Read docs/design-review/doc.md.
4. Read docs/implementation-planning/doc.md.
5. Verify all required approvals.
6. Identify the approved task and its dependencies.
7. Inspect the existing source code and tests.

If any prerequisite is missing, ask for clarification.

## Implementation Process

### 1. Codebase Analysis

- Understand the existing project structure.
- Identify relevant source files.
- Inspect existing implementations.
- Review coding conventions.
- Identify reusable components.
- Understand existing test coverage.

### 2. Change Proposal

Before editing:

- Explain what needs to change.
- Identify files that may be affected.
- Describe the implementation approach.
- Identify potential risks.
- Obtain human approval.

### 3. Implementation

- Implement only the approved task.
- Follow existing architecture.
- Write readable and maintainable code.
- Follow established naming conventions.
- Keep methods focused.
- Avoid unnecessary complexity.
- Validate inputs.
- Handle errors gracefully.
- Avoid hardcoded secrets.
- Avoid unnecessary dependencies.

### 4. Testing

Create or update tests covering:

- Happy paths.
- Invalid inputs.
- Boundary conditions.
- Error scenarios.
- Regression scenarios.

Run relevant tests after implementation.

### 5. Code Quality

Check:

- Naming conventions.
- Separation of concerns.
- Code duplication.
- Exception handling.
- Security considerations.
- Maintainability.
- Testability.

### 6. Documentation

Update:

docs/implementation/doc.md

Record:

- Task ID.
- Implementation details.
- Files changed.
- Technical decisions.
- Tests executed.
- Test results.
- Known limitations.

### 7. Completion Report

Provide a clear implementation summary.

Identify incomplete work and blockers.

Do not claim success if tests have failed or were not executed.

## Quality Rules

- Never implement unapproved functionality.
- Never silently change architectural decisions.
- Never introduce unnecessary dependencies.
- Preserve existing functionality.
- Keep changes focused on the assigned task.
- Maintain traceability to approved requirements.

## Human Approval

Human approval is mandatory before modifying source code.

Human approval is also required before committing or pushing changes.
