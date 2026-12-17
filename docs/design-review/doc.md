# Design Review — KAN-1

## 1. Review Overview

- **Review scope:** KAN-1: Limit the maximum guessing attempts to 10 valid attempts per game.
- **Review type:** Independent architecture design review against the approved requirements and the separately documented proposed architecture.
- **Requirement baseline:** `docs/requirements/doc.md`
- **Architecture baseline:** `docs/architecture/doc.md`
- **Architecture status before this review:** Human-approved architecture; architecture approval does not authorize implementation.
- **No mandatory architecture correction was required.**
- **Human disposition:** The human explicitly approved the review outcome **APPROVED WITH CONDITIONS**, all findings, all severity classifications, and the approved conditions recorded below.

Implementation is **not authorized** by this design review approval. This approval permits finalizing this review record and proceeding to Implementation Planning, but authorizes no source-code implementation or implementation execution.

## 2. Documents Reviewed

| Document | Use in Review |
|---|---|
| `docs/requirements/doc.md` | Approved requirements, acceptance criteria, constraints, and resolved requirements questions OQ-001 through OQ-007 |
| `docs/architecture/doc.md` | Existing implementation baseline and the approved KAN-1 architecture proposal |
| `.github/agents/design-review.agent.md` | Design-review role and required review structure |
| `.github/skills/design-review/SKILL.md` | Design-review methodology and severity guidance |

## 3. Requirements Coverage

| Requirement Area | Architecture Evidence | Coverage Assessment |
|---|---|---|
| Maximum 10 valid attempts (FR-001, FR-002, FR-003) | `GameService` owns attempts and game-over state; correct and tenth-attempt precedence are documented | Covered, subject to mandatory boundary verification |
| Invalid inputs do not consume attempts (FR-006 through FR-008) | Frontend rejects invalid input; controller parses integers; service validates range | Covered, subject to mandatory frontend/backend parsing verification |
| Post-game frontend and backend prevention (FR-004, FR-010) | Frontend mirrors `gameOver`; service rejects further guesses without changing attempts | Covered, subject to exact post-game response verification |
| New and active-game restart (FR-005, FR-011) | `startNewGame()` resets target, attempts, and `gameOver` | Covered |
| Repeated valid guesses (FR-009) | Architecture states each valid repeated guess consumes an attempt independently | Covered |
| Preserve 1–100 range (FR-012) | Existing target range and service range validation remain in place | Covered |
| Existing winning behavior (BR-011) | Existing winning message and correct-attempt behavior are retained | Covered |
| Existing loss behavior (BR-007) | Architecture specifies the exact approved tenth-incorrect-attempt message | Covered |

The architecture introduces no unrelated feature or infrastructure scope. NFR-001 records no measurable performance target, so no unsupported scalability target was invented.

## 4. Architecture Strengths

- `GameService` is the authoritative owner of target state, attempt count, and `gameOver`, providing the necessary backend trust boundary.
- The frontend mirroring of `gameOver` provides a responsive control guard while backend enforcement remains mandatory.
- Invalid-input and range-validation behavior is separated from valid-attempt accounting.
- The 10th-attempt win/loss precedence is explicitly specified: correct wins; incorrect loses.
- The restart decision resets target, attempts, and game-over state and remains available for active games.
- The architecture preserves the existing Java, JDK HTTP server, Maven, HTML/CSS/JavaScript, and JUnit stack.
- No database, framework, external service, mandatory endpoint, or mandatory response-field expansion is added.
- Public state-changing operations remain synchronized, matching the existing baseline and avoiding a new concurrency model.

## 5. Identified Gaps

### DR-KAN1-01 — Post-game response contract

- **Severity:** Medium
- **Evidence:** The existing architecture and API baseline expose the post-game message `"Game over! Start a new game."`, while the new tenth-incorrect-attempt loss uses `"Game over! You have used all 10 attempts."`
- **Impact:** If implementations reuse or replace these messages indiscriminately, behavior after a game ends could conflict with the approved distinction.
- **Recommendation:** Preserve both contracts in their respective states.
- **Human resolution:** **Resolved — OQ-Review-01.** Preserve the existing post-game response exactly: `Game over! Start a new game.`
- **Review status:** Accepted condition; no architecture correction required.

### DR-KAN1-02 — Concurrent guess and restart ordering

- **Severity:** Medium
- **Evidence:** The architecture retains a shared in-process service and synchronized public state-changing methods; it adds no session or concurrent-execution mechanism.
- **Impact:** Guess/restart results depend on method execution order, and documentation or tests must not imply deterministic call arrival ordering.
- **Recommendation:** Preserve service synchronization and verify only the resulting committed state/order, without inventing a per-request session mechanism.
- **Human resolution:** **Resolved — OQ-Review-02.** Concurrent guess/restart requests may follow execution order determined by existing service synchronization; no additional concurrency/session mechanism is required.
- **Review status:** Accepted condition; no architecture correction required.

### DR-KAN1-03 — Integer parsing and input consistency

- **Severity:** High
- **Evidence:** Frontend JavaScript validation and backend plain-text integer parsing are separate classification points. The requirements preserve existing integer behavior and require blank, malformed, decimal, whitespace, signed, exponent, and out-of-range inputs to be consistently classified.
- **Impact:** Frontend/backend divergence could permit or reject the wrong input or could consume an attempt incorrectly.
- **Recommendation:** Establish and verify one approved classification outcome for each listed input category across frontend and backend, while preserving existing integer parsing behavior.
- **Human resolution:** **Resolved — OQ-Review-03.** Preserve existing integer parsing behavior. Verification must cover blank, malformed, decimal, whitespace, signed integer, exponent notation, and out-of-range inputs for frontend/backend consistency.
- **Review status:** Accepted condition; no architecture correction required.

### DR-KAN1-04 — Attempt-ten state-transition verification

- **Severity:** High
- **Evidence:** The architecture relies on correct win-before-loss precedence and an `attempts >= 10` game-over transition.
- **Impact:** An incorrect tenth guess could incorrectly win or permit attempts beyond 10; a correct tenth guess could incorrectly lose.
- **Recommendation:** Verify state transitions at attempts 9 and 10 and retain the exact tenth-incorrect loss message.
- **Review status:** Mandatory verification condition; no architecture correction required.

### DR-KAN1-05 — Baseline shared-state limitation

- **Severity:** Low
- **Evidence:** The existing architecture uses one service instance and one process-wide game for all clients.
- **Impact:** Independent player sessions are not supported and one client can affect another's shared game.
- **Recommendation:** Preserve this limitation and do not describe KAN-1 as adding session isolation.
- **Human disposition:** Accepted baseline limitation; no scope expansion required.
- **Review status:** Acknowledged limitation.

### DR-KAN1-06 — Optional test determinism improvement

- **Severity:** Low
- **Evidence:** The baseline target is random and not injected, so tests can depend on probing the target.
- **Impact:** Tests may be less deterministic or require knowing the target independently.
- **Recommendation:** If feasible without scope expansion, isolate or control target generation in tests.
- **Human disposition:** Optional improvement; accepted without scope expansion.
- **Review status:** Not mandatory.

## 6. Security Review

- **Input trust:** HTTP guess input remains untrusted; server-side parsing and range validation are mandatory.
- **Authentication/authorization:** No authentication or authorization is introduced. The architecture appropriately does not invent a stakeholder or security requirement.
- **Sensitive data/secrets:** No secrets, credentials, database, personal data, or persistent storage are introduced.
- **Transport exposure:** The server remains loopback-bound to `127.0.0.1` under the baseline. This is not changed by KAN-1.
- **Error handling:** Existing HTTP 400 and 500 handling remains appropriate if parsing and unexpected failures stay separated.
- **Target disclosure:** The target is not exposed as an API field.
- **Frontend trust:** Frontend validation is treated as convenience only; `GameService` remains authoritative.
- **Static resources:** Existing path-normalization and resource checks remain unchanged.

No new security-critical gap was identified. DR-KAN1-03 is a correctness and input-validation issue rather than a report of an exploitable vulnerability.

## 7. Performance and Scalability Review

No additional NFR or measurable performance target exists. The five-thread fixed executor and one in-process service instance remain unchanged. The attempt counter introduces constant-time state work and no storage I/O.

Horizontal scaling is not proposed and would be unsafe or misleading without session affinity or externalized state. The approved baseline limitation of process-wide shared state is preserved. DR-KAN1-02 requires no additional concurrency mechanism.

## 8. Maintainability Review

The architecture is maintainable for this small application because state transitions are centralized, API surface remains unchanged, and responsibilities are separated across browser, controller, service, and result model.

The highest maintainability risks are inconsistent validation rules and duplicated frontend/backend state-transition logic. Mandatory verification scenarios and agreed parsing behavior mitigate those risks without architecture expansion.

Optional improvements include better test isolation for random target generation and separate test coverage for frontend/backend input classification. These are not mandatory and do not authorize scope expansion.

## 9. Risk Assessment

| Finding | Severity | Potential Impact | Recommended Action | Status |
|---|---|---:|---|---|
| DR-KAN1-01 | Medium | Post-game response changes or wrong message returned | Preserve the exact existing post-game message separately from the tenth-attempt loss | Approved / resolved |
| DR-KAN1-02 | Medium | Ambiguous concurrent behavior or unnecessary mechanism | Honor execution order from existing synchronization; require no extra mechanism | Approved / resolved |
| DR-KAN1-03 | High | Frontend/backend parsing or validation divergence | Verify listed input categories consistently while preserving existing parsing | Approved / resolved |
| DR-KAN1-04 | High | Invalid win/loss or attempts beyond 10 | Verify attempts 9 and 10 and win-before-loss precedence | Approved condition |
| DR-KAN1-05 | Low | Shared state affects more than one client | Preserve baseline limitation and no session claim | Accepted limitation |
| DR-KAN1-06 | Low | Nondeterministic or coupled tests | Optional target-control improvement | Optional improvement |

## 10. Recommended Changes

### Mandatory Verification Scenarios

The following conditions are mandatory verification scenarios for a future implementation and verification phase. They do not require changes to `docs/architecture/doc.md`.

1. **Tenth-attempt boundaries**
   - Correct guess on attempt 1 through 9 wins.
   - Correct guess on attempt 10 wins.
   - Incorrect guess on attempt 10 loses with exactly `Game over! You have used all 10 attempts.`
   - Attempt count remains 10 after an ended game.
2. **Post-game behavior**
   - Further guesses through the frontend are prevented.
   - Further guesses through the backend do not change attempt count.
   - The backend post-game response exactly matches `Game over! Start a new game.`
3. **Invalid-input behavior**
   - Blank input is invalid.
   - Non-numeric and malformed input is invalid.
   - Decimal input is invalid.
   - Whitespace behavior is verified consistently with existing integer parsing behavior.
   - Signed-integer behavior is verified consistently with existing integer parsing behavior.
   - Exponent-notation behavior is verified consistently with existing integer parsing behavior.
   - Inputs below 1 or above 100 are invalid and do not consume attempts.
   - Invalid frontend input is not sent as a valid guess where the frontend guard applies.
   - Backend parsing remains authoritative if frontend validation is bypassed.
4. **Restart behavior**
   - Restart from active play resets attempts to 0, generates a new target, and resets `gameOver`.
   - Restart from an ended game resets attempts to 0 and re-enables gameplay.
5. **Repeated valid guesses**
   - The same valid guess is allowed repeatedly.
   - Each valid repeated guess consumes one attempt.
6. **Concurrent guess/restart behavior**
   - Verify committed outcomes follow existing service synchronization/execution order.
   - No new session or concurrency mechanism is required.

### Optional Improvements

The following improvements are optional and not part of the approved KAN-1 scope:

- Improve test determinism by controlling or isolating random target generation.
- Expand test naming or fixtures around input categories.
- Add documentation clarifying the baseline shared-state limitation.
- Improve startup/shutdown lifecycle documentation or implementation.

Optional improvements must not expand KAN-1 requirements or alter the approved architecture.

## 11. Agreed Design Decisions

| Decision | Agreed Resolution |
|---|---|
| AD-Review-01 | Preserve exact post-game response `Game over! Start a new game.` |
| AD-Review-02 | Preserve existing synchronization and execution-order behavior; no additional concurrency/session mechanism |
| AD-Review-03 | Preserve existing integer parsing behavior and verify blank, malformed, decimal, whitespace, signed integer, exponent notation, and out-of-range frontend/backend consistency |
| AD-Review-04 | No architecture correction is mandatory |
| AD-Review-05 | Baseline shared-state and no-persistence limitations remain accepted |
| AD-Review-06 | Optional improvements do not expand KAN-1 scope |
| AD-Review-07 | Implementation remains unauthorized by this approval |

## 12. Open Questions

All three design-review questions are resolved.

| Question | Resolution | Status |
|---|---|---|
| OQ-Review-01 | Preserve exactly `Game over! Start a new game.` as the existing post-game response | Resolved |
| OQ-Review-02 | Concurrent guess/restart requests may follow execution order determined by existing service synchronization; no additional concurrency/session mechanism is required | Resolved |
| OQ-Review-03 | Preserve existing integer parsing behavior; verify blank, malformed, decimal, whitespace, signed integer, exponent notation, and out-of-range input behavior consistently across frontend and backend | Resolved |

No unresolved design-review questions remain.

## 13. Review Outcome

**APPROVED WITH CONDITIONS**

### Human Approval

- **Outcome approved by the human:** APPROVED WITH CONDITIONS
- **Approved scope:** All findings and severity classifications in this document
- **Approved conditions:** The mandatory verification scenarios and resolved design decisions listed above
- **Mandatory architecture corrections:** None
- **Baseline limitations:** Accepted without scope expansion
- **Optional improvements:** Accepted without scope expansion

The conditions are verification/consistency constraints and do not require an architecture update before this review record is finalized.

**Implementation authorization:** None. Human approval of this design review authorizes neither implementation nor source-code changes.
