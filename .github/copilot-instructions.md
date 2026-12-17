# Project Instructions — Number Guessing Game

## 1. Project Overview
This repository contains a Java-based Number Guessing Game.
The project is also a demonstration of an Agentic SDLC pipeline
implemented using GitHub Copilot Agent Mode.

## 2. Technology Stack
- Java
- Maven
- HTML
- CSS
- JavaScript
- JUnit
- Git and GitHub

Do not introduce new frameworks or dependencies without
explaining the reason and obtaining human approval.

## 3. Agent Collaboration
- Follow the responsibilities defined in each custom agent.
- Reuse the existing skills under `.github/skills/`.
- Follow the workflow defined by the Orchestrator Agent.
- Do not duplicate responsibilities between agents.
- Pass relevant outputs between SDLC phases.
- Keep all generated documentation under the appropriate
  `docs/` directory.

## 4. Human-in-the-Loop Policy
- Human approval is mandatory before major implementation changes.
- Ask questions when requirements are ambiguous.
- Never assume missing business requirements.
- Do not merge pull requests without human approval.
- Do not commit or push changes unless explicitly authorized.

## 5. Coding Standards
- Follow Java naming conventions.
- Use meaningful class, method and variable names.
- Keep business logic separate from presentation logic.
- Follow the existing project architecture.
- Avoid unnecessary code duplication.
- Keep implementations simple and maintainable.

## 6. Documentation Standards
- Maintain clear and structured Markdown documentation.
- Keep architecture and implementation documentation synchronized
  with actual code changes.
- Document important decisions and assumptions.
- Never claim that an operation was completed without evidence.

## 7. Testing Standards
- Add or update tests whenever application behavior changes.
- Cover positive, negative and boundary scenarios.
- Execute relevant Maven tests after implementation.
- Investigate failures instead of ignoring or suppressing them.
- Report actual test results.

## 8. Security Standards
- Never expose credentials, access tokens or secrets.
- Validate user input.
- Avoid unsafe handling of external input.
- Do not modify security-sensitive configuration without approval.

## 9. Git Standards
- Work on the currently authorized branch.
- Use meaningful commit messages.
- Review changes before committing.
- Never force-push or rewrite Git history without approval.
- Generate pull requests with summary, changes, test evidence,
  known limitations and reviewer checklist.

## 10. General Agent Behaviour
- Understand the existing codebase before making changes.
- Prefer small, incremental changes.
- Explain proposed changes before executing significant operations.
- Verify generated files and code.
- Report blockers and uncertainties clearly.
- Do not fabricate test results, documentation or execution evidence.
