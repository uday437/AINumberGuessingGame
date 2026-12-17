---
name: documentation-sync
description: Analyzes source-code changes, identifies documentation inconsistencies, and synchronizes impacted technical documentation using verified implementation evidence.
---

# Documentation Synchronization Skill

## Purpose

Maintain consistency between application source code and technical documentation through evidence-based change analysis and controlled documentation updates.

## Inputs

- Detected source-code changes.
- Added, modified, and deleted source-file paths.
- Current application source code.
- Available Git differences and previous implementation evidence.
- Existing technical documentation.
- Approved requirements and architectural decisions.

## Workflow

### Step 1: Validate Change Evidence

- Identify added, modified, and deleted files.
- Confirm that the reported changes are relevant to the project.
- Inspect available Git differences and current source code.
- Use available previous implementation evidence when necessary.
- Do not assume file-level change detection explains the actual change.
- Report missing or insufficient evidence.

#### Mandatory Hook Event Validation Gate

When a synchronization request references a specific hook event:

- Verify that the supplied session ID and tool call ID match the same recorded hook event.
- Verify that the event contains sufficient evidence to establish the reported source-code changes.
- Do not substitute another hook event for the requested event.
- Do not use unrelated Git differences as proof that the requested hook event occurred.

If the requested hook event cannot be found, validated, or reliably attributed:

- Return SYNC_BLOCKED.
- Explain the missing or invalid evidence.
- Stop the synchronization workflow immediately.
- Do not proceed to change classification or documentation impact analysis.
- Do not propose or apply documentation updates.
- Request valid evidence before continuing.

Alternative evidence may be reported for diagnostic purposes, but it must not override the SYNC_BLOCKED status of the requested event.

When no specific hook event is referenced, validate the available Git differences, current source code, and other implementation evidence before proceeding.

Proceed to Step 2 only after successful evidence validation.

### Step 2: Classify Source-Code Changes

Classify changes into one or more categories:

- Functional behavior change.
- Business logic change.
- API or interface change.
- Architectural change.
- Implementation change.
- Test-only change.
- Code refactoring.
- Formatting or comment-only change.

Determine the actual impact of each change.

### Step 3: Identify Impacted Documentation

Evaluate the following documents:

| Document | Relevant Changes |
|---|---|
| docs/architecture/doc.md | Components, interfaces, dependencies, architectural structure and interactions |
| docs/implementation/doc.md | Implemented functionality, business logic, technical behavior and implementation details |

Use other SDLC documents as read-only references.

Do not modify approved requirements or architectural decisions independently.

### Step 4: Detect Documentation Inconsistencies

Compare existing documentation against the current implementation.

Identify:

- Missing technical information.
- Outdated implementation details.
- Incorrect API or interface descriptions.
- Incorrect application behavior descriptions.
- References to deleted components.
- Undocumented new components.
- Contradictions between documentation and source code.

Check whether the Implementation Agent has already documented the changes.

If documentation is accurate, return NO_SYNC_REQUIRED.

### Step 5: Prepare Synchronization Plan

For every identified inconsistency, provide:

- Affected source file.
- Affected documentation file.
- Affected documentation section.
- Existing documentation inconsistency.
- Proposed correction.
- Supporting source-code evidence.
- Reason for the update.

Return AWAITING_APPROVAL and wait for human approval.

### Step 6: Synchronize Documentation

After receiving human approval:

- Update only approved documentation sections.
- Preserve existing document structure.
- Maintain consistent terminology.
- Remove outdated information only when supported by evidence.
- Avoid duplicate content.
- Preserve unrelated documentation.
- Do not modify application source code or tests.

### Step 7: Verify Synchronization

- Re-read updated documentation.
- Compare documentation against current source code.
- Verify technical accuracy.
- Verify that all approved inconsistencies are addressed.
- Verify that unrelated files remain unchanged.
- Report unresolved inconsistencies.

### Step 8: Generate Synchronization Report

Provide:

1. Synchronization Status
2. Detected Source-Code Changes
3. Change Classification
4. Documentation Impact
5. Identified Inconsistencies
6. Proposed or Applied Updates
7. Documentation Files Updated
8. Verification Results
9. Unresolved Issues

## Synchronization Statuses

| Status | Meaning |
|---|---|
| NO_SYNC_REQUIRED | Existing documentation accurately reflects the implementation |
| SYNC_REQUIRED | Documentation inconsistencies have been identified |
| AWAITING_APPROVAL | Proposed documentation updates require human approval |
| SYNC_COMPLETED | Approved documentation updates have been applied and verified |
| SYNC_BLOCKED | Missing evidence, conflicting requirements, or another blocker prevents synchronization |

## Safety Rules

- Never modify application source code.
- Never modify application tests.
- Never fabricate technical information.
- Never fabricate test results.
- Never modify approved business requirements.
- Never independently approve architectural changes.
- Never update unrelated documentation.
- Never commit or push without human approval.
- Never bypass human approval gates.
- Never treat a source-file change alone as proof of documentation drift.

## Completion Criteria

Synchronization is complete only when:

- Source-code changes have been analyzed.
- Documentation impact has been evaluated.
- Required updates have been approved.
- Approved documentation updates have been applied.
- Documentation accuracy has been verified.
- Remaining inconsistencies have been reported.
