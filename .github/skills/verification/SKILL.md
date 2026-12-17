---
name: verification
description: Provides a systematic software verification methodology covering unit testing, integration testing, functional validation, regression testing, security checks, and documentation quality.
---

# Software Verification Skill

## Purpose

Establish that implemented software meets approved requirements and is ready for pull request review.

## Prerequisites

Read:

1. docs/requirements/doc.md
2. docs/architecture/doc.md
3. docs/implementation-planning/doc.md
4. docs/implementation/doc.md
5. docs/code-review/doc.md

Verify that code review findings have been addressed.

If mandatory documents are missing, report the issue.

## Verification Process

### 1. Verification Planning

Identify:

- Features requiring verification.
- Relevant test cases.
- Required test environment.
- External dependencies.
- Expected results.

### 2. Unit Testing

Validate individual components.

For Java projects, use the existing test framework and Maven test lifecycle.

Check:

- Normal behaviour.
- Invalid inputs.
- Boundary conditions.
- Exception handling.

### 3. Integration Testing

Verify interactions between components.

Check:

- API request handling.
- API response correctness.
- Component communication.
- Invalid requests.
- Unexpected failures.

### 4. Functional Testing

Verify application behaviour against acceptance criteria.

Ensure that each approved requirement has corresponding verification evidence.

### 5. Regression Testing

Run existing tests to identify unintended changes.

Compare results with the expected baseline where available.

### 6. Security Verification

Check:

- Input validation.
- Sensitive information exposure.
- Secret management.
- Error response handling.
- Obvious security weaknesses.

### 7. Documentation Quality Check

Verify:

- Required documentation exists.
- Documents are readable.
- Requirements match implementation.
- Test evidence is accurate.
- Known limitations are documented.
- No contradictory information exists.

### 8. Test Execution

For Maven projects, consider:

- `mvn clean test`
- `mvn clean verify`

Run the appropriate commands and capture actual results.

Do not report a command as successful unless it has completed successfully.

### 9. Defect Reporting

For every failure, record:

- Defect ID.
- Description.
- Affected component.
- Steps to reproduce.
- Expected result.
- Actual result.
- Severity.
- Recommended correction.

### 10. Verification Report

Create or update:

docs/verification/doc.md

Include evidence for every completed verification activity.

## Quality Rules

- Never fabricate test results.
- Never ignore failing tests.
- Never mark untested features as verified.
- Separate automated and manual testing.
- Preserve existing functionality.
- Report unresolved defects clearly.

## Human Approval

Present the complete verification report.

Wait for explicit human approval before marking verification complete.
