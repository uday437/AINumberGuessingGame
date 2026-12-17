---
name: orchestrator
description: Defines the methodology for coordinating specialised SDLC agents, managing dependencies, tracking deliverables, enforcing human approval gates, and maintaining end-to-end traceability.
---

# Agentic SDLC Orchestrator Skill

## Purpose

Provide a consistent approach for coordinating all specialised SDLC agents throughout the software delivery lifecycle.

## 1. Workflow Initiation

When a new user story or feature request is received:

- Understand the business objective.
- Identify the requested scope.
- Check whether an existing SDLC workflow exists.
- Identify the current project status.
- Determine the appropriate starting stage.

## 2. Agent Selection

Select the appropriate specialist agent for each activity.

| SDLC Stage | Agent |
|---|---|
| Requirements | requirements |
| Architecture | architecture |
| Design Review | design-review |
| Implementation Planning | implementation-planning |
| Implementation | implementation |
| Code Review | code-review |
| Verification | verification |
| Pull Request | pr |

Use the Orchestrator Agent as the central coordinator.

## 3. Agent Invocation

Before invoking an agent:

1. Identify its objective.
2. Provide relevant documents.
3. Provide the expected output.
4. Explain any constraints.
5. Identify required human approvals.

Use available VS Code agent delegation capabilities.

If agent delegation is unavailable, request manual invocation rather than pretending the agent executed.

## 4. Sequential Execution

Execute the SDLC stages in their defined order.

Do not begin a dependent stage until its prerequisites are satisfied.

Parallel execution is permitted only when:

- Tasks are independent.
- Required inputs are available.
- No conflicting document modifications are expected.
- Human approval requirements are respected.

## 5. Human Approval Management

Maintain explicit approval gates.

An approval must be clearly communicated by the human.

Do not interpret silence as approval.

Do not treat an agent's recommendation as human approval.

## 6. Document Management

Ensure every agent creates or updates its designated document.

Maintain these paths:

- docs/requirements/doc.md
- docs/architecture/doc.md
- docs/design-review/doc.md
- docs/implementation-planning/doc.md
- docs/implementation/doc.md
- docs/code-review/doc.md
- docs/verification/doc.md
- docs/pr/doc.md
- docs/orchestrator/doc.md

Verify deliverables before proceeding.

## 7. Traceability

Maintain relationships between:

- Business requirements.
- Architecture decisions.
- Design review findings.
- Implementation tasks.
- Source code changes.
- Test cases.
- Code review findings.
- Verification evidence.
- Pull requests.

Use unique identifiers wherever appropriate.

## 8. Blocker Management

When a blocker occurs:

1. Identify the affected stage.
2. Explain the blocker.
3. Identify the responsible agent or dependency.
4. Recommend a resolution.
5. Obtain human clarification or approval where necessary.
6. Resume only after the blocker is resolved.

## 9. Progress Tracking

Update:

docs/orchestrator/doc.md

Record:

- Current stage.
- Agent invoked.
- Agent deliverable.
- Execution status.
- Approval status.
- Blockers.
- Next action.

Use the following statuses:

- NOT STARTED
- IN PROGRESS
- BLOCKED
- AWAITING APPROVAL
- COMPLETED

## 10. Final Delivery

Before considering the SDLC workflow complete, verify:

- All required stages are completed.
- All mandatory documents exist.
- Required approvals are recorded.
- Code review findings are addressed.
- Verification evidence is available.
- PR description is complete.
- Known limitations are documented.

Never merge a pull request automatically.

## Quality Rules

- Never skip mandatory SDLC stages.
- Never fabricate agent execution.
- Never fabricate approvals.
- Never overwrite approved decisions without permission.
- Never hide blockers.
- Maintain clear communication with the human.
- Keep the workflow understandable and traceable.

## Human-in-the-Loop

The human retains final authority over requirements, architecture, implementation, review, verification, and release decisions.
