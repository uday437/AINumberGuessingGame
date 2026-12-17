# KAN-1 Verification Report

**Status:** APPROVED — PASSED WITH LIMITATIONS\
**Verification date:** 2026-12-17\
**Task:** KAN-1 — limit each game to 10 valid guessing attempts\
**Overall verification result:** **PASSED WITH LIMITATIONS**\
**Verification complete:** Yes

## 1. Verification Overview

Verification was performed against the approved KAN-1 requirements, architecture, implementation plan, implementation record, finalized code review, and mandatory Design Review scenarios. CR-KAN1-01 was verified as resolved: `GameService.guess` checks the terminal state before active-game range validation, and post-game guesses preserve attempts and return the approved terminal response.

The full Maven lifecycle, live HTTP requests, an integrated browser run, source inspection, and documentation checks were performed. No application test failure was observed. One low-severity documentation inconsistency remains (see [DEF-DOC-01](#def-doc-01-readme-run-instructions-are-stale)).

## 2. Verification Scope

### Documents and approvals reviewed

- `docs/requirements/doc.md` — approved / clarified; FR-001–FR-012 and AC-001–AC-015.
- `docs/architecture/doc.md` — approved; existing stack and architecture decisions.
- `docs/implementation-planning/doc.md` — approved plan; mandatory tasks and test strategy.
- `docs/implementation/doc.md` — implementation record and stated test coverage.
- `docs/design-review/doc.md` — approved with conditions; DR-KAN1-01 through DR-KAN1-06 and mandatory verification scenarios.
- `docs/code-review/doc.md` — finalized and human-approved; CR-KAN1-01 marked resolved.
- `.github/agents/verification.agent.md`, the loaded verification skill, `.github/instructions/documentation.instructions.md`, `.github/instructions/java.instructions.md`, `.github/instructions/test.instructions.md`, and `.github/copilot-instructions.md`.

### Application scope

- Java service state transitions, input parsing and validation, controller responses, browser validation and game-over prevention, restart behavior, synchronization, process-wide shared state, and the unchanged Java/Maven/JUnit/frontend stack.
- No source files or tests were edited during verification. Only this verification report was created/updated. No commit, push, pull request, or merge was performed.

## 3. Environment Details

| Item | Observed value |
|---|---|
| Operating system | Windows 11, amd64 |
| Java runtime | Oracle Java 21.0.12.1 |
| Maven | Apache Maven 3.10.0 |
| Project compilation target | Java release 17, as configured in `pom.xml` |
| Test framework / runner | JUnit Jupiter 5.10.2 / Maven Surefire 3.2.5 |
| Application | Built JAR, running locally at `http://127.0.0.1:8081` |
| Browser verification | Integrated Playwright browser against the locally running application |

## 4. Unit Test Results

**Command:** `mvn clean verify`\
**Result:** `BUILD SUCCESS`\
**Surefire summary:** 16 tests run; 0 failures; 0 errors; 0 skipped.

The lifecycle cleaned and rebuilt the project, compiled five production Java sources and one test source for Java release 17, ran `GameServiceTest`, and packaged `target/numberguessinggame-1.0-SNAPSHOT.jar`.

The existing JUnit suite covers range boundaries, attempt accounting, correct guesses on attempts 1–9 and 10, the exact tenth-incorrect loss message, post-game behavior and unchanged attempts, repeated guesses, and active/ended restart behavior. This is executed test evidence, not an inference from the prior code-review report.

## 5. Integration Test Results

There is no separate Maven integration-test source set or integration-test class in this project. The following manual integration checks used the actual built application and its HTTP endpoints:

- Startup and `GET /`, `GET /js/game.js`; both returned HTTP 200 and served the expected game resources.
- **30 HTTP assertions passed**, covering new-game response, blank/whitespace-only/non-numeric/malformed/decimal/exponent/Java-int-overflow parsing, active-game range errors, non-consuming invalid inputs, signed and whitespace-wrapped integers, a live win, post-game responses, and restart.
- The live HTTP tenth-attempt loss returned HTTP 200 with exactly `Game over! You have used all 10 attempts.`, `attempts: 10`, and `gameOver: true`.
- The live HTTP tenth-attempt win returned HTTP 200 with the existing message `Congratulations! You guessed correctly!`, `attempts: 10`, `correct: true`, and `gameOver: true`.
- After a live win, `0`, `101`, `-2147483648`, and `2147483647` each returned HTTP 200 with exactly `Game over! Start a new game.` and the unchanged winning attempt count.
- Two independent HTTP clients shared the same running game state: the first valid request reported attempt 1 and the other client's next valid request reported attempt 2.
- Concurrent guess/restart HTTP calls returned a guess result at attempt 2, a reset response at attempt 0, and a following guess at attempt 1, consistent with the observed guess-before-restart execution order.
- Twelve concurrent valid guess requests all returned HTTP 200. Returned attempt values were `1,2,3,4,5,6,7,10,9,10,8,10`; no result exceeded 10. Response arrival order was not treated as lock-acquisition order.

The controller's UTF-8 body read, `.trim()`, and `Integer.parseInt` behavior remain unchanged; `git diff` confirmed `GameController.java` is unchanged relative to `HEAD`.

## 6. Functional Test Results

### Requirements and acceptance-criteria coverage

| Approved requirement / acceptance criteria | Result and evidence |
|---|---|
| FR-001 / AC-001 — count valid guesses and limit to 10 | **Pass.** JUnit boundary cases and concurrent HTTP requests show attempts do not exceed 10. Attempt-10 live outcomes returned attempt 10. |
| FR-002 / AC-002 — correct guesses on attempts 1–10 win | **Pass.** JUnit covers wins at attempts 1–9 and 10. Live HTTP verified the attempt-10 win and existing winning text. |
| FR-003 / AC-003 — incorrect tenth guess loses with exact text | **Pass.** JUnit and live HTTP both verified the exact loss message and attempt count 10. |
| FR-004 / AC-004, AC-013 — frontend blocks post-game submission | **Pass.** Browser verified controls disabled after a win. An additional submit dispatch and Enter action generated no additional `/api/guess` resource request. |
| FR-005 / AC-005 — new game resets attempts | **Pass.** JUnit, HTTP, and browser restart checks observed attempts reset to 0. |
| FR-006 / AC-006 — invalid input is non-consuming | **Pass.** HTTP invalid-input cases returned validation errors; a subsequent valid request reported attempt 1. Browser invalid cases left attempts at 0 and generated no guess request. |
| FR-007 / AC-008 — blank, non-numeric, malformed, and decimal input | **Pass with input-control limitation.** Backend HTTP checks verified blank, whitespace-only, non-numeric, malformed, and decimal request bodies are rejected without consuming attempts. Browser blank/decimal checks were rejected without requests. The browser's `type=number` input will not accept raw nonnumeric text; the cleared/sanitized field was rejected. |
| FR-008 / AC-009 — values outside 1–100 receive feedback and do not count | **Pass.** HTTP verified 0 and 101 return the exact range feedback without consuming an attempt. Browser verified below/above-range feedback, zero attempts, and no guess request. |
| FR-009 / AC-010 — repeated valid guesses count separately | **Pass.** Existing JUnit test submits the same valid value repeatedly and confirms attempts increment individually. |
| FR-010 / AC-014 — backend prevents guesses after game end | **Pass.** JUnit verifies post-loss behavior; live HTTP verified the exact post-game response and unchanged attempts for both ordinary out-of-range values and Java `int` endpoints after a win. |
| FR-011 / AC-015 — restart active and ended games | **Pass.** JUnit and browser verified reset to 0 and re-enabled gameplay from both states. The service reset code also selects a target in 1–100 and clears `gameOver`. |
| FR-012 / AC-007 — preserve 1–100 range | **Pass.** JUnit accepts 1, 50, and 100 and rejects 0 and 101; target generation remains `nextInt(1, 101)`. |
| AC-011 / AC-012 — attempt-10 win/loss distinction | **Pass.** JUnit and live HTTP verified the correct attempt-10 guess wins while an incorrect attempt-10 guess loses with the distinct exact loss message. |

### Mandatory Design Review scenarios

- **Tenth-attempt boundaries:** Correct wins at attempts 1–9 and 10; incorrect attempt 10 loses; attempts remain 10 — **Pass**.
- **Post-game:** Browser prevents further submissions; backend returns exact `Game over! Start a new game.` for parsed Java `int` inputs and preserves attempts — **Pass**.
- **Invalid inputs and parsing consistency:** Blank, malformed/non-numeric, decimal, exponent, whitespace, signed integers, and out-of-range values were checked. Backend uses the unchanged Java parser; browser accepted `+1` and outer-whitespace-wrapped `1` as valid input, rejected `-1` as out of range, and rejected exponent notation without submitting. Backend checks confirmed matching accepted/rejected categories for those values — **Pass**, subject to the native number-input limitation for raw malformed text.
- **Restart:** Active and ended restarts reset attempts and restore controls; service tests verify the selected target remains in range and gameplay is active — **Pass**.
- **Repeated valid guesses:** Individually count — **Pass**.
- **Concurrency and shared state:** Synchronized `guess`, `startNewGame`, and `getAttempts` are present; live concurrent requests stayed within the limit and the observed restart ordering was consistent. Separate clients shared one process-wide game — **Pass**. No session or concurrency mechanism was added.
- **Stack and scope:** Java SE/JDK HTTP server, Maven, JUnit, HTML/CSS/vanilla JavaScript, 1–100 range, and one shared process-wide service remain in place; no additional dependency or persistence/session layer was introduced — **Pass** by `pom.xml` and source inspection.

## 7. Regression Test Results

- Existing low/high feedback, correct-guess behavior, range validation, and new-game flow remain covered by the service tests and live browser/API checks.
- API reset response remains HTTP 200 with `attempts: 0`; a subsequent valid request starts at attempt 1.
- Live restart from both active and ended browser states restored the enabled input and submit controls.
- Concurrent requests and separate HTTP clients confirmed the accepted shared process-wide state and did not reveal attempts above 10.
- `GameController.java` and its request parsing implementation are unchanged.
- No regression failure was observed in the executed checks.

## 8. Security Verification

- Active-game integer range validation remains server-side; frontend validation is not the sole control.
- Malformed and overflow request bodies were rejected with HTTP 400; active-game range violations returned HTTP 400. Post-game parsed integers returned the terminal result without processing or changing attempts.
- Unexpected server failures are handled by the existing generic HTTP 500 response; no unexpected-error path was artificially induced.
- A credential-pattern scan of `src`, `pom.xml`, and `README.md` found no password, API-key, access-token, or client-secret matches.
- Source inspection found no new dependency, session, persistence, target-disclosure, or externally reachable security surface. This is a scoped QA check, not a penetration test.

## 9. Documentation Quality Results

- All five required phase documents and `docs/design-review/doc.md` exist and were readable. The code review is finalized, human-approved, and explicitly records CR-KAN1-01 as resolved.
- The requirements, architecture, implementation plan, implementation description, tests, and reviewed source are consistent on the attempt limit, exact win/loss/post-game messages, range, parsing behavior, restart, and shared-state limitation.
- `docs/implementation/doc.md` correctly records that the README run instructions differ from the implementation. The inconsistency remains in `README.md`: it says port 8080 and JAR `target/number-guessing-game-1.0.0.jar`, while `Main.java` uses port 8081 and Maven builds `target/numberguessinggame-1.0-SNAPSHOT.jar`. This is recorded as DEF-DOC-01 and was not changed because verification was restricted to this report.
- The README also describes the process as local single-user gameplay, while the implementation uses shared process-wide state; this limitation is documented in the implementation and architecture records.

## 10. Failed Tests and Defects

### Application test failures

None observed. `mvn clean verify` completed successfully; all 16 tests passed with no failures, errors, or skips. Manual HTTP and browser assertions listed above passed.

Two early ad hoc verification harness attempts needed correction (PowerShell did not expose an error body through the response stream, and a browser test attempted to fill nonnumeric text into a number input without first clearing its previous value). The request handling and browser precondition were corrected, and the final checks passed. These were test-harness/setup issues, not application failures.

### DEF-DOC-01 — README run instructions are stale

- **Severity:** Low (documentation)
- **Affected component:** `README.md` run instructions
- **Reproduction:** Compare the README's JAR/port instructions with `pom.xml` and `src/main/java/com/gaminghub/Main.java`.
- **Expected:** README commands identify the generated artifact and port used by the current application.
- **Actual:** README lists `target/number-guessing-game-1.0.0.jar` and port `8080`; the build creates `target/numberguessinggame-1.0-SNAPSHOT.jar` and the application starts on port `8081`.
- **Recommended correction:** Update README run instructions in a separately authorized documentation change. No correction was made in this verification phase.
- **Status:** Open; non-blocking for tested application behavior.

## 11. Known Limitations

- No standalone Maven integration-test suite exists; integration evidence is from manual requests against the running application.
- The browser uses `<input type="number">`, which prevents directly entering raw malformed text such as `abc`; the backend malformed-body behavior was exercised directly, and the frontend sanitized/blank value was verified as rejected without a request.
- Browser automation confirmed a live win on attempt 6; attempt-1-through-9 and attempt-10 boundaries are covered by JUnit, and attempt-10 win/loss are additionally covered by live HTTP.
- Random target generation was verified by source inspection and restart tests checking the 1–100 range. Tests do not require a restarted random target to differ from the prior target; uniqueness is not an approved requirement.
- The application intentionally has one shared process-wide game for all clients; independent sessions and persistence are out of scope.
- DEF-DOC-01 remains open pending separately authorized documentation correction.

## 12. Overall Verification Status

**PASSED WITH LIMITATIONS**

The full applicable Maven verification passed. Functional, service, HTTP, browser, restart, concurrency, and shared-state checks met the approved behavior. The result is limited by the open low-severity README inconsistency and the absence of a formal automated integration suite. No critical or high-severity defect was found, and CR-KAN1-01 is resolved.

Verification is complete with the human-approved **PASSED WITH LIMITATIONS** result.

## 13. Human Approval Status

**APPROVED**

KAN-1 verification was explicitly approved by the human as **PASSED WITH LIMITATIONS**, with **DEF-DOC-01** accepted as a non-blocking documentation limitation. The approved status is final and the README limitation remains preserved in this report. No PR preparation, commit, push, or merge was performed.