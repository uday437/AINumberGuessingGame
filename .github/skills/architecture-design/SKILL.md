---
name: architecture-design
description: Defines a structured approach for analysing approved requirements and producing secure, scalable, maintainable software architecture designs.
---

# Architecture Design Skill

## Purpose

Guide the Architecture Agent in translating approved business requirements into a technically feasible system architecture.

## Prerequisites

Before starting architecture design:

1. Read docs/requirements/doc.md.
2. Verify that requirements have been approved.
3. Understand the existing project structure and technology stack.
4. Identify known constraints and dependencies.
5. Ask questions if critical information is missing.

## Architecture Design Process

### 1. Requirement Analysis

- Identify functional requirements.
- Identify non-functional requirements.
- Identify architectural drivers.
- Identify system constraints.
- Identify external integrations.

### 2. Architecture Selection

- Evaluate suitable architectural styles.
- Recommend the most appropriate style.
- Explain the reasoning behind the recommendation.
- Consider simplicity, maintainability, scalability and cost.

### 3. Technology Selection

For each technology recommendation:

- Identify the technology.
- Explain its purpose.
- Explain why it is suitable.
- Identify alternatives.
- Document relevant trade-offs.

### 4. Component Design

Identify:

- Major system components.
- Component responsibilities.
- Component dependencies.
- Communication mechanisms.
- External systems and integrations.

### 5. Data Flow Design

Document:

- Data entry points.
- Processing activities.
- Communication between components.
- Data storage requirements.
- Response and error flows.

Use Mermaid diagrams where appropriate.

### 6. Quality Attributes

Evaluate:

- Security
- Performance
- Scalability
- Availability
- Reliability
- Maintainability
- Observability

### 7. Risk Identification

Identify architectural risks, their potential impact, and proposed mitigation strategies.

### 8. Architecture Documentation

Document the final approved architecture in:

docs/architecture/doc.md

## Quality Rules

- Never invent requirements.
- Clearly distinguish facts, assumptions and recommendations.
- Avoid unnecessary architectural complexity.
- Justify major technical decisions.
- Ensure architecture addresses approved requirements.
- Highlight unresolved architectural questions.
- Never implement source code as part of architecture design.

## Human Approval

Present the architecture proposal to the human.

Only update the document with approved decisions.

Never independently declare an architecture approved.
