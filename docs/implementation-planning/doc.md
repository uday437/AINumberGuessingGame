# KAN-1 Implementation Planning

**Status: APPROVED — PLAN ONLY**

**Implementation authorization:** None. The KAN-1 Implementation Plan is approved for planning purposes only. This approval does **not** authorize implementation, source-code changes, test execution, Jira changes, or handoff to Implementation.

## 1. Planning Overview

This draft converts the approved KAN-1 requirements and approved architecture for a 10-valid-attempt game limit into a dependency-ordered implementation roadmap. The Design Review is **APPROVED WITH CONDITIONS** and requires mandatory boundary, post-game, input, restart, repeated-guess, and concurrency verification.

The plan preserves Java SE 17, JDK `HttpServer`, Maven, HTML/CSS/vanilla JavaScript, and JUnit. It does not introduce frameworks, dependencies, persistence, sessions, or measurable performance targets. The accepted shared process-wide game state remains unchanged.

## 2. Input Documents

| Input | Status/Use |
|---|---|
| `docs/requirements/doc.md` | Approved / Clarified; source for FR, AC, BR, constraints, and resolved OQ-001 through OQ-007 |
| `docs/architecture/doc.md` | Approved; source for components and architecture decisions AD-KAN1-01 through AD-KAN1-07 |
| `docs/design-review/doc.md` | APPROVED WITH CONDITIONS; source for mandatory verification and resolved DR-KAN1-01 through DR-KAN1-06 decisions |
| `.github/agents/implementation-planning.agent.md` | Planning role and required document structure |
| `.github/skills/implementation-planning/SKILL.md` | Planning methodology |
| Existing repository structure | Baseline inspected; no dependency/framework assumptions added |

## 3. Implementation Scope

### Mandatory scope

- Enforce a maximum of 10 valid guesses in `GameService`.
- Preserve the existing winning message and correct-guess precedence.
- Add the exact tenth-incorrect-attempt loss message.
- Preserve invalid-input and range behavior without consuming attempts.
- Preserve exact post-game backend response `Game over! Start a new game.`
- Preserve frontend game-over prevention and backend post-game enforcement.
- Preserve restart behavior for active and ended games.
- Preserve repeated valid guesses and process-wide synchronized execution order.
- Add JUnit verification for mandatory boundaries and state transitions.
- Verify frontend/backend input classification consistently while preserving existing integer parsing behavior.

### Explicit exclusions

- No new dependencies or frameworks.
- No database, persistence, sessions, per-user state, or session isolation.
- No API fields/endpoints beyond the approved existing concepts.
- No new NFR or performance targets.
- No changes to the 1–100 range.
- No implementation during this planning phase.

### Optional/deferred improvement

- Target-generation testability improvement is **optional/deferred** and omitted from mandatory scope. It may be considered later only without scope expansion or dependency changes.

## 4. Task Breakdown

### IP-KAN1-01 — Establish implementation traceability and baseline

- **Description:** Confirm task-to-requirement/architecture traceability and identify the existing source and test locations that future implementation will use.
- **Priority:** P0
- **Dependencies:** Approved requirements, approved architecture, approved design review, and explicit approval of this plan.
- **Traceability:** Planning control; covers all approved FR/AC/BR and architecture decisions.
- **Expected Deliverables:** Traceability baseline and identified existing Maven, Java, frontend, and JUnit locations; no source changes.
- **Acceptance Criteria:**
  - **Given** this draft, **When** reviewed, **Then** every mandatory task cites approved FR/AC/BR and architecture decisions.
  - **Given** the existing repository, **When** mapped, **Then** only existing components and JUnit/Maven tooling are referenced.
- **Verification Method:** Documentation review and repository inspection.
- **Potential Risks:** Scope invention or missing traceability. Mitigation: use only the approved input documents.

### IP-KAN1-02 — Implement authoritative attempt-limit state transitions

- **Description:** Update `GameService` behavior so valid guesses increment attempts once and correct-attempt 10 wins before tenth-incorrect loss handling.
- **Priority:** P0
- **Dependencies:** IP-KAN1-01.
- **Traceability:** FR-001, FR-002, FR-003; AC-001, AC-002, AC-003, AC-011, AC-012; BR-004, BR-005, BR-006, BR-007, BR-008; AD-KAN1-01, AD-KAN1-04.
- **Expected Deliverables:** Authoritative attempt accounting and win/loss transition logic in `GameService`.
- **Acceptance Criteria:**
  - **Given** a new game, **When** valid guesses are submitted, **Then** attempts increase only once per valid guess and never exceed 10.
  - **Given** attempts 1–9, **When** a guess is correct, **Then** the existing winning message is returned and `gameOver` is true.
  - **Given** nine valid incorrect guesses, **When** attempt 10 is correct, **Then** the result wins, attempts remain 10, and `gameOver` is true.
  - **Given** nine valid incorrect guesses, **When** attempt 10 is incorrect, **Then** the exact loss message is `Game over! You have used all 10 attempts.`, attempts remain 10, and `gameOver` is true.
- **Verification Method:** JUnit boundary/state-transition tests.
- **Potential Risks:** Incorrect precedence or attempts above 10. Mitigation: check correct guess before the tenth-attempt exhaustion branch.

### IP-KAN1-03 — Preserve invalid-input and range behavior

- **Description:** Preserve existing integer parsing and range validation across frontend and backend. Invalid input must not increment attempts.
- **Priority:** P0
- **Dependencies:** IP-KAN1-01.
- **Traceability:** FR-006, FR-007, FR-008; AC-006, AC-008, AC-009; BR-001, BR-002, BR-003, BR-012; AD-KAN1-03.
- **Expected Deliverables:** Frontend rejection feedback and authoritative backend parsing/range enforcement.
- **Acceptance Criteria:**
  - **Given** blank, malformed/non-numeric, or decimal input, **When** submitted, **Then** it is invalid and no attempt is consumed.
  - **Given** outer whitespace, **When** classified in frontend/backend, **Then** behavior remains aligned with existing parsing behavior and no new policy is invented.
  - **Given** a signed integer, **When** classified in frontend/backend, **Then** behavior remains aligned with existing integer/range behavior and no new policy is invented.
  - **Given** exponent notation, **When** classified in frontend/backend, **Then** behavior remains aligned with existing integer parsing and no new exponent policy is invented.
  - **Given** input below 1 or above 100, **When** submitted, **Then** range feedback is displayed and attempts do not increase.
- **Verification Method:** JUnit/controller tests for backend behavior and browser/manual or existing frontend verification for classification.
- **Potential Risks:** Frontend/backend divergence, especially exponent, whitespace, signed, and decimal categories. Mitigation: use an explicit category matrix and keep server parsing authoritative.

### IP-KAN1-04 — Preserve backend post-game rejection

- **Description:** Ensure backend guesses after `gameOver` are not processed and do not change attempts.
- **Priority:** P0
- **Dependencies:** IP-KAN1-01; IP-KAN1-02.
- **Traceability:** FR-010; AC-014; BR-009; DR-KAN1-01; AD-Review-01.
- **Expected Deliverables:** Exact backend post-game response `Game over! Start a new game.` with unchanged attempts.
- **Acceptance Criteria:**
  - **Given** `gameOver` is true, **When** another guess reaches the backend, **Then** HTTP 200 JSON is returned.
  - **Given** a post-game guess, **When** inspected, **Then** `message` is exactly `Game over! Start a new game.`, `correct` is false, `gameOver` is true, and attempts are unchanged.
- **Verification Method:** JUnit/service/controller verification and local HTTP verification.
- **Potential Risks:** Confusing the post-game response with the tenth-loss response or incrementing attempts. Mitigation: maintain separate terminal branches and exact-string assertions.

### IP-KAN1-05 — Prevent frontend submissions after game end

- **Description:** Mirror `gameOver` in the browser and disable/ignore further guess submission locally.
- **Priority:** P1
- **Dependencies:** IP-KAN1-01; IP-KAN1-02; IP-KAN1-04.
- **Traceability:** FR-004; AC-004, AC-013; BR-009; AD-KAN1-02.
- **Expected Deliverables:** Frontend control disabling and terminal-state mirroring.
- **Acceptance Criteria:**
  - **Given** a winning or tenth-incorrect result, **When** the frontend receives `gameOver: true`, **Then** guess input and submit controls are disabled or submissions are ignored.
  - **Given** frontend game-over state, **When** Enter or submit is activated, **Then** no guess API request is made.
- **Verification Method:** Browser/manual frontend verification and source review.
- **Potential Risks:** Stale frontend state. Mitigation: mirror every returned `gameOver` and retain backend enforcement.

### IP-KAN1-06 — Reset active and ended games

- **Description:** Preserve restart for active and ended games, resetting attempts, target, and `gameOver`.
- **Priority:** P0
- **Dependencies:** IP-KAN1-01; IP-KAN1-02.
- **Traceability:** FR-005, FR-011; AC-005, AC-015; BR-010; AD-KAN1-05.
- **Expected Deliverables:** Restart behavior in `GameService` and frontend re-enable behavior.
- **Acceptance Criteria:**
  - **Given** an active or ended game, **When** restart is requested, **Then** attempts become 0, a new target is generated in 1–100, and `gameOver` becomes false.
  - **Given** a successful restart response, **When** frontend state updates, **Then** attempts display 0 and gameplay controls are re-enabled.
- **Verification Method:** JUnit service tests and browser/API verification.
- **Potential Risks:** Partial reset or stale controls. Mitigation: reset target, attempts, and `gameOver` in one synchronized operation.

### IP-KAN1-07 — Preserve repeated valid guesses

- **Description:** Allow the same valid guess repeatedly and consume one attempt per submission.
- **Priority:** P1
- **Dependencies:** IP-KAN1-02.
- **Traceability:** FR-009; AC-010; BR-008.
- **Expected Deliverables:** Repeated-valid-guess behavior without deduplication.
- **Acceptance Criteria:**
  - **Given** an active game, **When** the same valid guess is submitted repeatedly, **Then** each submission increments attempts by one until attempt 10 or a win.
- **Verification Method:** JUnit repeated-guess tests.
- **Potential Risks:** Accidental duplicate suppression. Mitigation: do not add caching or deduplication.

### IP-KAN1-08 — Preserve synchronized execution order

- **Description:** Retain synchronized public state-changing service operations and verify guess/restart committed outcomes.
- **Priority:** P1
- **Dependencies:** IP-KAN1-02; IP-KAN1-06.
- **Traceability:** DR-KAN1-02, DR-KAN1-05; AD-Review-02, AD-Review-05.
- **Expected Deliverables:** No new concurrency/session mechanism; verification of synchronized shared-state outcomes.
- **Acceptance Criteria:**
  - **Given** concurrent guess/restart calls, **When** synchronized operations commit, **Then** resulting state follows their execution order.
  - **Given** concurrent calls, **When** outcomes are inspected, **Then** no per-user session or persistence behavior is added.
- **Verification Method:** Focused JUnit synchronization tests that assert committed state, not request arrival order.
- **Potential Risks:** Tests assume deterministic network arrival or introduce sessions. Mitigation: assert only execution-committed service outcomes.

### IP-KAN1-09 — Preserve HTTP/controller parsing behavior

- **Description:** Keep plain-text guess parsing and existing HTTP 400/200 behavior aligned with `GameController` and `GameService`.
- **Priority:** P1
- **Dependencies:** IP-KAN1-02; IP-KAN1-03; IP-KAN1-04.
- **Traceability:** FR-007, FR-008, FR-010; AC-008, AC-009, AC-014; AD-KAN1-06.
- **Expected Deliverables:** Existing endpoint behavior, JSON state shape, HTTP 400 validation feedback, and HTTP 200 post-game result.
- **Acceptance Criteria:**
  - **Given** an integer body in range, **When** `/api/guess` receives it, **Then** HTTP 200 JSON follows existing fields.
  - **Given** a blank or non-integer body, **When** received, **Then** HTTP 400 returns existing invalid-number feedback.
  - **Given** an integer outside 1–100, **When** received, **Then** HTTP 400 returns existing range feedback.
- **Verification Method:** JUnit/controller or local HTTP verification using plain-text bodies.
- **Potential Risks:** JSON shape or status drift. Mitigation: retain existing endpoints and `GameResult` fields.

### IP-KAN1-10 — Add mandatory JUnit boundary tests

- **Description:** Expand existing JUnit coverage for attempts 1–10, invalid inputs, range, restart, repeated guesses, post-game, and synchronization.
- **Priority:** P0
- **Dependencies:** IP-KAN1-02 through IP-KAN1-09.
- **Traceability:** FR-001 through FR-012; AC-001 through AC-015; BR-001 through BR-012; DR-KAN1-01 through DR-KAN1-06.
- **Expected Deliverables:** JUnit test additions under the existing test source tree.
- **Acceptance Criteria:**
  - **Given** attempts 1–9, **When** correct guesses are tested, **Then** every win path is covered.
  - **Given** attempt 10, **When** correct and incorrect outcomes are tested separately, **Then** win and exact loss behavior are distinguished.
  - **Given** post-game, invalid, range, repeated, restart, and concurrency scenarios, **When** tested, **Then** approved behavior is asserted.
- **Verification Method:** Maven Surefire/JUnit.
- **Potential Risks:** Random targets make tests nondeterministic. Mitigation: use existing target probing or the explicitly deferred optional testability improvement.

### IP-KAN1-11 — Add frontend/HTTP end-to-end verification

- **Description:** Verify mandatory browser and HTTP scenarios without new frameworks or dependencies.
- **Priority:** P1
- **Dependencies:** IP-KAN1-03 through IP-KAN1-10.
- **Traceability:** FR-004, FR-010; AC-013, AC-014; DR-KAN1-01, DR-KAN1-03, DR-KAN1-04.
- **Expected Deliverables:** Verification checklist/results for frontend, HTTP, and shared state behavior.
- **Acceptance Criteria:**
  - **Given** frontend and backend, **When** mandatory input categories are exercised, **Then** classifications and attempt consumption align.
  - **Given** post-game state, **When** extra guesses are attempted, **Then** frontend sends no request and backend returns the exact existing response with unchanged attempts.
- **Verification Method:** Manual/browser verification and local HTTP requests plus JUnit.
- **Potential Risks:** Browser timing obscures backend enforcement. Mitigation: verify backend independently as the authority.

## 5. Task Prioritisation

| Priority | Tasks | Reason |
|---|---|---|
| P0 | IP-KAN1-01, 02, 03, 04, 06, 10 | Core state transitions, input integrity, restart, exact terminal behavior, and mandatory test coverage |
| P1 | IP-KAN1-05, 07, 08, 09, 11 | Frontend mirroring, repeated guesses, synchronization, HTTP alignment, and integration verification |
| P2/P3 | None mandatory | No optional implementation work is included |

## 6. Dependency Mapping

```text
IP-KAN1-01
├── IP-KAN1-02
│   ├── IP-KAN1-04
│   ├── IP-KAN1-05
│   ├── IP-KAN1-06
│   ├── IP-KAN1-07
│   └── IP-KAN1-08
├── IP-KAN1-03
│   └── IP-KAN1-09
├── IP-KAN1-04
│   └── IP-KAN1-09
└── IP-KAN1-02 through IP-KAN1-09
    └── IP-KAN1-10
        └── IP-KAN1-11
```

IP-KAN1-02 and IP-KAN1-03 may proceed as separate implementation workstreams after approval and authorization. Integration is verified by IP-KAN1-09 and IP-KAN1-10.

## 7. Blocked Tasks

Every implementation task from IP-KAN1-02 through IP-KAN1-11 is blocked until:

1. This plan receives explicit human approval.
2. Separate implementation authorization is given.
3. The Implementation phase is explicitly started.

IP-KAN1-01 is also pending plan approval before it is handed to a future workflow. The optional target-generation improvement is not a blocked task; it is deferred out of mandatory scope.

No unresolved requirements or design-review questions block planning.

## 8. Parallel Execution Opportunities

After explicit plan approval and implementation authorization:

- Backend attempt-state, post-game, and restart work: IP-KAN1-02, 04, 06.
- Frontend input and game-over guards: IP-KAN1-03, 05.
- Test work: IP-KAN1-10 may proceed alongside implementation after the behavior matrix is established.

Controller integration IP-KAN1-09 and end-to-end verification IP-KAN1-11 must follow relevant backend/frontend implementation.

## 9. Testing Strategy

### Mandatory unit/service scenarios

- Correct guess on attempts 1–9 wins.
- Correct guess on attempt 10 wins and retains attempt 10.
- Incorrect guess on attempt 10 returns the exact tenth-loss message and retains attempt 10.
- Post-game guesses return exactly `Game over! Start a new game.` and do not change attempts.
- Blank, malformed/non-numeric, decimal, and out-of-range inputs are invalid and consume no attempt (with range validation feedback for out-of-range).
- Outer whitespace, signed integer, and exponent notation behavior is verified against existing integer parsing and frontend/backend consistency; do not prescribe a new classification or attempt outcome.
- Restart from active and ended games resets attempts to 0, generates a new 1–100 target, and resets `gameOver`.
- Repeated identical valid guesses each consume an attempt.
- Concurrent guess/restart calls follow synchronized execution order with no session mechanism.

### HTTP/frontend verification

- `/api/guess` retains plain-text parsing and HTTP 400/200 behavior.
- `/api/new-game` retains its existing reset response.
- The frontend prevents post-game submission.
- Invalid frontend input is not sent.
- Backend remains authoritative if frontend validation is bypassed.

### Regression scope

- Existing 1–100 range.
- Existing winning, too-low, and too-high behavior.
- Existing shared process-wide state.
- Existing Java/JDK/Maven/JUnit stack.

No performance/load target or new test dependency is approved.

## 10. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Attempt 10 correct guess is handled as loss | Implement and test win precedence before exhaustion |
| Tenth-loss text is confused with post-game text | Preserve two exact distinct strings and dedicated assertions |
| Invalid input increments attempts | Validate/parse before the service attempt increment |
| Frontend/backend parsing diverges | Use a category matrix and keep existing server parsing authoritative |
| Shared state affects multiple clients | Preserve accepted process-wide state; exclude sessions |
| Concurrent tests assume arrival order | Assert synchronized committed outcomes only |
| Random target makes boundary tests nondeterministic | Use existing probing or the explicitly deferred optional improvement |
| Optional improvement expands scope | Keep it outside mandatory tasks |

## 11. Implementation Sequence

1. Obtain explicit plan approval and separate implementation authorization.
2. Establish traceability (IP-KAN1-01).
3. Implement attempt-limit transitions (IP-KAN1-02).
4. Implement/align input classification (IP-KAN1-03).
5. Implement post-game and restart behavior (IP-KAN1-04, IP-KAN1-06).
6. Implement frontend guards and repeated guesses (IP-KAN1-05, IP-KAN1-07).
7. Preserve synchronization and HTTP behavior (IP-KAN1-08, IP-KAN1-09).
8. Add JUnit and browser/HTTP verification (IP-KAN1-10, IP-KAN1-11).

## 12. Open Questions

None. Requirements OQ-001 through OQ-007 are resolved. Design-review OQ-Review-01 through OQ-Review-03 are resolved. No additional requirements, architecture, or testing questions remain.

## 13. Human Approval Status

- **Current status:** **APPROVED — PLAN ONLY**
- **Requirements:** Approved / Clarified
- **Architecture:** Approved
- **Design Review:** Approved With Conditions
- **Implementation planning:** Approved by the human for planning purposes only
- **Implementation authorization:** **NOT GRANTED**

This plan was reviewed and approved for planning purposes only. Plan approval alone does not authorize implementation. A separate explicit implementation authorization is required before source code is modified or tests are executed.
