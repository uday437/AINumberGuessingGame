---
name: pr
description: Defines a structured pull request preparation and delivery process, including changelog generation, Git inspection, test evidence, and reviewer checklists.
---

# Pull Request Management Skill

## Purpose

Prepare a complete and review-ready pull request using verified implementation evidence.

## Prerequisites

Read:

1. docs/requirements/doc.md
2. docs/architecture/doc.md
3. docs/design-review/doc.md
4. docs/implementation-planning/doc.md
5. docs/implementation/doc.md
6. docs/code-review/doc.md
7. docs/verification/doc.md

Confirm that:

- Implementation is complete.
- Code review has been completed.
- Critical and high-severity findings are resolved.
- Verification has passed or has explicitly approved limitations.
- Human approvals are documented.

If any prerequisite is missing, do not create the PR.

## PR Preparation Process

### 1. Git Inspection

Inspect:

- Current branch.
- Target branch.
- Git status.
- Changed files.
- Git diff.
- Commit history.

Identify unrelated or sensitive changes.

### 2. PR Title

Create a concise, descriptive title.

Follow existing repository conventions.

### 3. PR Description

Generate all mandatory sections.

#### Summary

Explain the purpose and business value in 2–3 sentences.

#### Changes Made

List files added or modified with explanations.

#### Test Evidence

Include actual test commands and results.

Include CI links when available.

#### Known Limitations

Document unresolved issues and out-of-scope requirements.

#### Reviewer Checklist

Generate a checklist covering:

- Requirements.
- Architecture.
- Correctness.
- Security.
- Error handling.
- Test coverage.
- Documentation.
- Limitations.

### 4. Changelog

Create or update CHANGELOG.md.

Follow the existing format.

Include:

- Change summary.
- Features added.
- Defects fixed.
- Relevant breaking changes.

Do not invent version numbers.

### 5. PR Documentation

Create or update:

docs/pr/doc.md

Store the complete PR draft and supporting information.

### 6. Human Review

Present:

- PR title.
- PR description.
- Changelog entry.
- Changed files.
- Test evidence.
- Known limitations.

Wait for explicit approval.

### 7. PR Creation

After approval:

- Use the configured GitHub integration.
- Create the PR against the approved target branch.
- Verify the returned PR URL.
- Record the actual PR status.

If GitHub integration is unavailable, provide the prepared PR content for manual creation.

## Quality Rules

- Never fabricate GitHub URLs.
- Never fabricate CI results.
- Never merge automatically.
- Never bypass repository policies.
- Never include secrets.
- Never hide known defects.
- Maintain traceability throughout the SDLC.

## Human Approval

Human approval is mandatory before committing, pushing, or creating a PR.

The human reviewer retains final control over merging.
