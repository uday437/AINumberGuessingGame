---
name: requirements-analysis
description: Analyse software user stories, identify functional and non-functional requirements, detect ambiguities, define acceptance criteria, and prepare structured requirements documentation.
---

# Requirements Analysis Skill

## Purpose

Provide a standardised approach for analysing software user stories
and converting them into clear, complete and testable requirements.

## Instructions

### 1. Understand the User Story

Identify:

- Who is requesting the functionality?
- What functionality is required?
- Why is the functionality needed?
- What business problem does it solve?

Use the following format:

As a [user],
I want [functionality],
So that [business value].

### 2. Identify Functional Requirements

Identify the specific behaviours the application must support.

Each requirement must:
- Have a unique identifier (FR-001, FR-002).
- Describe one expected behaviour.
- Be clear and testable.

### 3. Identify Non-Functional Requirements

Consider:

- Performance
- Security
- Availability
- Scalability
- Usability
- Maintainability
- Reliability

Do not invent numerical targets. Ask the stakeholder when targets are missing.

### 4. Identify Business Rules

Capture business constraints and decision-making rules.

Assign identifiers such as BR-001 and BR-002.

### 5. Identify Acceptance Criteria

Write acceptance criteria using Given-When-Then format.

Example:

Given the user is on the login page,
When valid credentials are submitted,
Then the user should be logged in successfully.

### 6. Identify Gaps

Look for:

- Missing information
- Ambiguous statements
- Conflicting requirements
- Missing error scenarios
- Unclear business rules
- Missing acceptance criteria

Ask the human clarification questions.

Do not assume answers.

### 7. Document Assumptions and Dependencies

Clearly distinguish confirmed facts from assumptions.

Identify dependencies on external systems, APIs, teams or services.

### 8. Human Approval

Present the complete requirements for human review.

Do not finalise documentation until explicit approval is received.

## Output Format

Prepare requirements documentation with these sections:

1. User Story
2. Business Objective
3. Stakeholders
4. Functional Requirements
5. Non-Functional Requirements
6. Business Rules
7. Acceptance Criteria
8. Assumptions
9. Dependencies
10. Constraints
11. Open Questions

## Quality Checklist

Before presenting the requirements, verify:

- Every requirement is understandable.
- Every functional requirement is testable.
- Acceptance criteria cover expected behaviour.
- Error scenarios have been considered.
- Ambiguities are documented.
- Assumptions are clearly identified.
- No business requirements have been invented.
