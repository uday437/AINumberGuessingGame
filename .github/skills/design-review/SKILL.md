---
name: design-review
description: Provides a structured methodology for reviewing software architecture, identifying design weaknesses, assessing risks, and documenting review decisions.
---

# Design Review Skill

## Purpose

Ensure that proposed software architecture is reviewed systematically before implementation begins.

## Prerequisites

Before conducting a review:

1. Read docs/requirements/doc.md.
2. Read docs/architecture/doc.md.
3. Verify that requirements are approved.
4. Verify that an architecture proposal exists.
5. Identify any previously agreed architectural decisions.

## Design Review Process

### 1. Requirements Coverage

- Map functional requirements to architecture components.
- Verify non-functional requirements are addressed.
- Identify requirements without architectural support.
- Identify unnecessary architectural complexity.

### 2. Component Review

Evaluate:

- Component responsibilities.
- Separation of concerns.
- Component dependencies.
- Communication mechanisms.
- Interface definitions.
- External integrations.

### 3. Technology Review

Evaluate:

- Technology suitability.
- Compatibility with the existing project.
- Dependency choices.
- Long-term maintainability.
- Technology-specific risks.

### 4. Security Review

Evaluate:

- Authentication and authorization.
- Sensitive data handling.
- Input validation.
- Secure communication.
- Secret management.
- Access control.

### 5. Performance and Scalability Review

Evaluate:

- Potential bottlenecks.
- Resource consumption.
- Expected workload.
- Scalability requirements.
- Availability and reliability.

### 6. Maintainability Review

Evaluate:

- Separation of concerns.
- Modularity.
- Extensibility.
- Testability.
- Complexity.
- Documentation quality.

### 7. Risk Assessment

For each finding, document:

- Finding ID.
- Description.
- Severity.
- Evidence.
- Potential impact.
- Recommended corrective action.
- Review status.

Severity levels:

- Critical
- High
- Medium
- Low

### 8. Review Outcome

Select one outcome:

- APPROVED
- APPROVED WITH CONDITIONS
- REJECTED

Clearly document outstanding actions and their owners.

### 9. Documentation

Record findings and decisions in:

docs/design-review/doc.md

Update docs/architecture/doc.md only after agreed corrections are approved.

## Quality Rules

- Review against documented requirements.
- Never assume missing design details.
- Provide evidence for findings.
- Avoid subjective recommendations without technical justification.
- Separate mandatory corrections from optional improvements.
- Preserve traceability between requirements and design decisions.

## Human Approval

The human reviewer has final authority over design decisions.

Never independently approve or reject an architecture without presenting the findings for human review.
