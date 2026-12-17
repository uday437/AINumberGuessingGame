---
name: code-review
description: Defines a structured and evidence-based software code review process covering correctness, security, error handling, testing, maintainability, and dependency safety.
---

# Code Review Skill

## Purpose

Ensure implemented software is reviewed systematically before verification and release.

## Prerequisites

Read the following documents:

1. docs/requirements/doc.md
2. docs/architecture/doc.md
3. docs/design-review/doc.md
4. docs/implementation-planning/doc.md
5. docs/implementation/doc.md

If required documents are missing, report the gap.

## Review Process

### 1. Understand the Change

- Identify the implemented task.
- Understand the expected behaviour.
- Identify modified files.
- Review relevant existing code.

### 2. Requirements Compliance

Verify that every implemented change maps to an approved requirement.

Identify missing or incorrectly implemented functionality.

### 3. Correctness Review

Check:

- Business logic.
- Boundary conditions.
- Data handling.
- Unexpected application states.
- Potential runtime failures.

### 4. Security Review

Check:

- Input validation.
- Secret management.
- Sensitive information exposure.
- Unsafe API handling.
- Dependency vulnerabilities.

### 5. Error Handling Review

Check:

- Exception handling.
- Invalid input responses.
- Missing resources.
- API failure scenarios.
- Logging practices.

### 6. Test Coverage Review

Check:

- Unit tests.
- Integration tests.
- Happy paths.
- Negative scenarios.
- Boundary conditions.
- Regression coverage.

### 7. Maintainability Review

Check:

- Naming conventions.
- Method complexity.
- Code duplication.
- Separation of concerns.
- Unnecessary dependencies.

### 8. Dependency Review

Inspect dependency versions.

Use available dependency-analysis tools where appropriate.

Do not claim a dependency is vulnerable without evidence.

### 9. Findings Documentation

For each finding record:

- Finding ID.
- Severity.
- File path.
- Line number.
- Description.
- Impact.
- Recommended correction.
- Status.

### 10. Review Decision

Choose one:

- APPROVED
- APPROVED WITH MINOR RECOMMENDATIONS
- CHANGES REQUIRED
- BLOCKED

Document the reasoning.

## Quality Rules

- Every finding must have supporting evidence.
- Distinguish actual defects from suggestions.
- Do not modify source code.
- Do not approve unresolved critical or high-severity issues.
- Do not claim tests passed without execution evidence.

## Documentation

Create or update:

docs/code-review/doc.md

## Human Approval

Present the findings and recommendations.

The human reviewer makes the final approval decision.
