# Requirements — KAN-1

## Approval Status

- **Status:** Approved / Clarified
- **Approval decision:** The KAN-1 requirements and all prior requirements are explicitly approved. The human also explicitly approved the answers to OQ-001 through OQ-007.
- **Human decision source:** Explicit human answers supplied for OQ-001 through OQ-007.
- **Implementation status:** Clarified requirements are approved for the next SDLC phase; implementation is not authorized by this approval.

## User Story

As a player,
I want a maximum of 10 valid guessing attempts per game,
so that the game becomes more challenging.

## Business Objective

Limit each game to 10 valid guessing attempts while preserving the existing 1–100 number range.

## Stakeholders

- **Player:** Identified in the approved draft as the user.
- **Additional stakeholder identities:** Unknown; no product-owner, development-team, quality-assurance, or other stakeholder identities were established in the approved draft.

## Functional Requirements

- **FR-001:** The game shall track valid guessing attempts and limit the number of valid attempts to 10 per game.
- **FR-002:** A correct guess on valid attempt 1 through valid attempt 10 shall win the game and display a winning message.
- **FR-003:** If the tenth valid attempt is incorrect, the game shall end as a loss and display a game-over message.
- **FR-004:** After the game ends, the frontend shall prevent further guesses from being submitted.
- **FR-005:** Starting a new game shall reset the valid-attempt count, target number, and game-over state.
- **FR-006:** Invalid inputs shall not consume valid guessing attempts.
- **FR-007:** Blank, non-numeric, malformed, and decimal inputs are invalid and shall not consume attempts. Existing integer input validation shall be preserved.
- **FR-008:** Guesses outside the 1–100 range are invalid, shall display a validation message, and shall not consume attempts.
- **FR-009:** Repeated valid guesses are allowed, and every valid repeated guess shall consume one attempt.
- **FR-010:** After the game ends, both the frontend and backend shall prevent further guesses. The attempt count shall remain unchanged.
- **FR-011:** Restarting an active game shall be allowed and shall reset the attempt count, target number, and game-over state.
- **FR-012:** The number range shall remain 1–100.

## Non-Functional Requirements

- **NFR-001:** No additional non-functional requirements or measurable performance targets are established.

## Business Rules

- **BR-001:** A valid guess is an integer input within 1–100 that counts toward the per-game attempt limit.
- **BR-002:** Blank, non-numeric, malformed, and decimal inputs are invalid and do not consume an attempt.
- **BR-003:** Guesses outside 1–100 are invalid, display a validation message, and do not consume an attempt.
- **BR-004:** The maximum number of valid attempts in one game is 10.
- **BR-005:** A correct guess before or on attempt 10 wins the game.
- **BR-006:** A correct guess on attempt 10 wins the game.
- **BR-007:** An incorrect tenth valid guess ends the game as a loss and displays exactly “Game over! You have used all 10 attempts.”
- **BR-008:** Repeated valid guesses are allowed and each consumes one attempt.
- **BR-009:** After the game ends, neither the frontend nor the backend accepts or processes further guesses, and the attempt count remains unchanged.
- **BR-010:** Restarting an active game resets the attempt count, target number, and game-over state.
- **BR-011:** The existing winning message is retained.
- **BR-012:** The number range remains 1–100.

## Acceptance Criteria

- **AC-001:**\
  **Given** a new game has started,\
  **When** valid guesses are submitted,\
  **Then** the game shall track valid attempts and permit no more than 10 valid attempts.

- **AC-002:**\
  **Given** a game is active,\
  **When** the player submits a correct guess on valid attempt 1 through valid attempt 10,\
  **Then** the game shall end as a win and display a winning message.

- **AC-003:**\
  **Given** a game is active,\
  **When** the tenth valid attempt is incorrect,\
  **Then** the game shall end as a loss and display exactly “Game over! You have used all 10 attempts.”

- **AC-004:**\
  **Given** the game has ended,\
  **When** the player attempts to submit another guess in the frontend,\
  **Then** the frontend shall prevent further submission.

- **AC-005:**\
  **Given** a player starts a new game,\
  **When** gameplay begins,\
  **Then** the valid-attempt count shall reset.

- **AC-006:**\
  **Given** a game is active,\
  **When** the player submits an invalid input,\
  **Then** the invalid input shall not consume a valid attempt.

- **AC-007:**\
  **Given** a game uses the existing range,\
  **When** guesses are submitted,\
  **Then** the range shall remain 1–100.

- **AC-008:**\
  **Given** a game is active,\
  **When** the player submits blank, non-numeric, malformed, or decimal input,\
  **Then** the input shall be rejected as invalid and shall not increase the attempt count.

- **AC-009:**\
  **Given** a game is active,\
  **When** the player submits a guess below 1 or above 100,\
  **Then** a validation message shall be displayed and the attempt count shall not increase.

- **AC-010:**\
  **Given** a game is active,\
  **When** the player submits the same valid guess more than once,\
  **Then** each valid repeated guess shall count as one attempt.

- **AC-011:**\
  **Given** a game is active and nine valid incorrect guesses have been submitted,\
  **When** the tenth guess is correct,\
  **Then** the game shall end as a win, retain the existing winning message, and keep the attempt count at 10.

- **AC-012:**\
  **Given** a game is active and nine valid incorrect guesses have been submitted,\
  **When** the tenth guess is incorrect,\
  **Then** the game shall end as a loss and display exactly “Game over! You have used all 10 attempts.”

- **AC-013:**\
  **Given** the game has ended,\
  **When** a further guess is submitted through the frontend,\
  **Then** the frontend shall prevent submission and the attempt count shall remain unchanged.

- **AC-014:**\
  **Given** the game has ended,\
  **When** a further guess is submitted to the backend,\
  **Then** the backend shall prevent processing and the attempt count shall remain unchanged.

- **AC-015:**\
  **Given** an active game is in progress,\
  **When** the player restarts the game,\
  **Then** the attempt count shall reset, a new target number shall be selected, and the game-over state shall reset.

## Assumptions

- No additional assumptions are confirmed in the approved draft.
- The existing player-facing game behavior is the context for this requirement.

## Dependencies

- **D-001:** Existing game behavior must support tracking valid guesses, ending on a win or loss, resetting for a new game, and preserving the 1–100 range.
- **D-002:** No external system, API, team, or service dependency is confirmed by the approved draft.
- **D-003:** Existing game behavior must support generating a target number when starting or restarting a game.

## Constraints

- **C-001:** Each game is limited to 10 valid guessing attempts.
- **C-002:** Invalid inputs shall not consume valid guessing attempts.
- **C-003:** After a game ends, the frontend and backend shall prevent further guess submission.
- **C-004:** Starting or restarting a new game shall reset valid-attempt tracking, the target number, and game-over state.
- **C-005:** The number range shall remain 1–100.
- **C-006:** This requirements draft establishes behavior without defining implementation architecture.
- **C-007:** No new measurable non-functional requirement targets are established.

## Open Questions

- **No outstanding open questions.**
- **OQ-001 — Resolved:** Blank, non-numeric, malformed, and decimal inputs are invalid and do not consume attempts; existing integer input validation is preserved.
- **OQ-002 — Resolved:** Guesses outside 1–100 are invalid, display a validation message, and do not consume attempts.
- **OQ-003 — Resolved:** Repeated guesses are allowed; each valid repeated guess consumes one attempt.
- **OQ-004 — Resolved:** The existing winning message is retained; an exhausted game displays exactly “Game over! You have used all 10 attempts.” A correct guess on attempt 10 wins.
- **OQ-005 — Resolved:** Further guesses are prevented at both frontend and backend after the game ends, with no attempt-count change.
- **OQ-006 — Resolved:** Restarting an active game is allowed and resets the attempt count, target number, and game-over state.
- **OQ-007 — Resolved:** No additional non-functional requirements or measurable performance targets are required.