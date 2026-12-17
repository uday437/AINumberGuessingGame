# Proposed Architecture Documentation Baseline

## Baseline Status

This document describes the **existing implementation baseline** and includes the separately documented, human-approved KAN-1 architecture.

The approved requirements record is [docs/requirements/doc.md](../requirements/doc.md). It records approval of the KAN-1 requirements and all clarifications for OQ-001 through OQ-007. This architecture approval authorizes no implementation work.

## 1. Application Overview

The Number Guessing Game is a local browser application implemented with Java SE 17. It uses the JDK `com.sun.net.httpserver` package to:

- Serve HTML, CSS, and JavaScript resources.
- Accept guess submissions.
- Start new games.
- Return JSON responses describing game state.

A secret integer is generated between 1 and 100. The browser submits numeric guesses, and `GameService` determines whether each guess is correct, too low, or too high.

The application is self-contained and uses no database or persistent storage.

## 2. Technology Stack

| Technology | Existing Use |
|---|---|
| Java SE 17 | Application runtime and game logic |
| Maven | Build, compilation, testing, and packaging |
| JDK `com.sun.net.httpserver` | HTTP server and request handling |
| HTML5 | Browser interface structure |
| CSS3 | Browser interface presentation |
| Vanilla JavaScript | Browser input, validation, and API calls |
| JUnit Jupiter 5.10.2 | Unit tests |
| Maven Surefire 3.2.5 | Test execution |
| Maven Compiler Plugin 3.13.0 | Java compilation with Java 17 |
| Maven JAR Plugin 3.4.1 | Executable JAR creation |

There are no application runtime dependencies outside Java SE. JUnit Jupiter is scoped as a test dependency.

## 3. System Architecture

```mermaid
flowchart LR
    Browser[Browser UI]
    HTTP[GameHttpServer]
    Static[Static Resource Handler]
    Controller[GameController]
    Service[GameService]
    Model[GameResult]

    Browser -->|GET static resources| HTTP
    HTTP --> Static
    Browser -->|POST /api/guess| HTTP
    Browser -->|POST /api/new-game| HTTP
    HTTP --> Controller
    Controller --> Service
    Service --> Model
    Model --> Controller
    Controller --> Browser
```

The implementation uses a small layered structure:

- Presentation: HTML, CSS, and JavaScript.
- HTTP/server: `GameHttpServer`.
- Request handling: `GameController`.
- Business logic: `GameService`.
- Response data: `GameResult`.

## 4. Component Responsibilities

### `Main`

- Creates `GameHttpServer` using port `8081`.
- Starts the server.
- Prints the browser URL to standard output.
- Prints startup failures to standard error.

### `GameHttpServer`

- Binds to `127.0.0.1` and the supplied port.
- Creates one `GameService` instance.
- Registers `GameController` for `/api/`.
- Registers a static-resource handler for `/`.
- Uses a fixed five-thread executor.
- Serves `/` as `/static/index.html`.
- Serves other resources beneath `/static`.
- Rejects normalized paths outside `/static/` or containing `..`.
- Supplies content types for HTML, CSS, JavaScript, and unknown resources.
- Adds `Cache-Control: no-cache` to served static resources.

### `GameController`

- Handles both API endpoints.
- Rejects unsupported methods or paths with HTTP 405.
- Parses guess bodies as UTF-8 text.
- Converts parsing failures into HTTP 400 responses.
- Converts service range failures into HTTP 400 responses.
- Converts unhandled exceptions into HTTP 500 responses.
- Sends JSON responses with `application/json; charset=UTF-8`.

### `GameService`

- Generates a secret number from 1 through 100.
- Maintains the target number, attempt count, and game-over status.
- Rejects numbers below 1 or above 100 only while the game is active.
- For an ended game, checks `gameOver` before range validation and returns the existing post-game `GameResult` for any parsed Java `int`, including out-of-range values.
- Incrementally updates the attempt count for valid guesses.
- Returns a `GameResult` for correct, low, high, and game-over outcomes.
- Resets all game state when starting a new game.
- Synchronizes its public state-changing methods.

### `GameResult`

- Immutable record containing:
  - `message`
  - `attempts`
  - `correct`
  - `gameOver`

### Frontend

- `index.html` defines the guess input, submit button, attempt counter, message area, and new-game button.
- `game.js` validates input and calls the API using `fetch`.
- `style.css` provides the interface layout and message styles.

## 5. API Endpoints

### `POST /api/guess`

**Request**

- Method: `POST`
- Path: `/api/guess`
- Content type: The Java controller does not validate `Content-Type`; it reads the request body as text.
- Body: A plain-text integer, for example:

```text
50
```

**Successful guess response**

HTTP 200:

```json
{
  "message": "Too Low! Try a higher number.",
  "attempts": 1,
  "correct": false,
  "gameOver": false
}
```

A guess above the target produces:

```json
{
  "message": "Too High! Try a lower number.",
  "attempts": 1,
  "correct": false,
  "gameOver": false
}
```

A correct guess produces:

```json
{
  "message": "Congratulations! You guessed correctly!",
  "attempts": 1,
  "correct": true,
  "gameOver": true
}
```

A guess submitted after the game is over produces HTTP 200:

```json
{
  "message": "Game over! Start a new game.",
  "attempts": 1,
  "correct": false,
  "gameOver": true
}
```

The post-game response applies to any guess that the controller successfully parses as a Java `int`, including out-of-range values. It is returned before service range checks and preserves the existing attempt count without incrementing it.

**Non-integer request**

HTTP 400:

```json
{
  "message": "Please enter a valid number."
}
```

**Number below range**

For an active game, HTTP 400:

```json
{
  "message": "Enter a number between 1 and 100."
}
```

**Number above range**

For an active game, HTTP 400:

```json
{
  "message": "Enter a number between 1 and 100."
}
```

**Unexpected server failure**

HTTP 500:

```json
{
  "message": "Internal server error"
}
```

The controller prints the exception stack trace to standard error before sending this response.

### `POST /api/new-game`

**Request**

- Method: `POST`
- Path: `/api/new-game`
- Request body: None.

**Successful response**

HTTP 200:

```json
{
  "message": "New game started!",
  "attempts": 0
}
```

The service generates a new target number and resets attempts and `gameOver`.

**Unsupported method or path**

HTTP 405:

```json
{
  "message": "Method not allowed"
}
```

**Unexpected server failure**

HTTP 500:

```json
{
  "message": "Internal server error"
}
```

The service method is `synchronized`, so its normal execution does not expose a declared application-level error response.

### Static Resource Responses

`GET /` serves `index.html`. Other valid frontend paths serve their corresponding resources.

Missing static resources return HTTP 404 with no response body.

An unsafe or normalized-outside-static path returns HTTP 404 with no response body.

## 6. Request and Response Flows

### Guess Submission Flow

```mermaid
sequenceDiagram
    actor User
    participant JS as Browser JavaScript
    participant Server as GameHttpServer
    participant Controller as GameController
    participant Service as GameService
    participant Result as GameResult

    User->>JS: Enter and submit a number
    JS->>JS: Reject empty input or non-integer values
    JS->>JS: Reject values outside 1–100
    JS->>Server: POST /api/guess with plain-text body
    Server->>Controller: Dispatch request
    Controller->>Controller: Parse UTF-8 body as integer
    alt Body is not an integer
        Controller-->>JS: HTTP 400 with validation message
    else Body is outside 1–100
        alt Game is active
            Controller->>Service: guess(number)
            Service-->>Controller: IllegalArgumentException
            Controller-->>JS: HTTP 400 with range message
        else Game is over
            Controller->>Service: guess(number)
            Service-->>Controller: Post-game GameResult
            Controller-->>JS: HTTP 200 with post-game response
        end
    else Body is valid
        Controller->>Service: guess(number)
        alt Game is over
            Service-->>Controller: Game-over GameResult
        else Guess is correct
            Service->>Service: Set gameOver to true
            Service-->>Controller: Correct GameResult
        else Guess is lower than target
            Service-->>Controller: Low-guess GameResult
        else Guess is higher than target
            Service-->>Controller: High-guess GameResult
        end
        Controller-->>JS: HTTP 200 JSON
    end
    JS->>JS: Update attempts and message
    JS-->>User: Display result
```

An unexpected exception follows this path:

```mermaid
sequenceDiagram
    participant JS as Browser JavaScript
    participant Controller as GameController
    participant Service as GameService

    JS->>Controller: POST /api/guess
    Controller->>Service: guess(number)
    Service-->>Controller: Unexpected exception
    Controller->>Controller: Print stack trace
    Controller-->>JS: HTTP 500 JSON error
    JS-->>JS: Display connection or server error state
```

### New-Game Creation Flow

```mermaid
sequenceDiagram
    actor User
    participant JS as Browser JavaScript
    participant Server as GameHttpServer
    participant Controller as GameController
    participant Service as GameService

    User->>JS: Click New Game
    JS->>Server: POST /api/new-game
    Server->>Controller: Dispatch request
    alt Unsupported method or path
        Controller-->>JS: HTTP 405 JSON error
    else Valid POST
        Controller->>Service: startNewGame()
        Service->>Service: Generate target in range 1–100
        Service->>Service: Set attempts to 0
        Service->>Service: Set gameOver to false
        Controller-->>JS: HTTP 200 JSON
    end
    JS->>JS: Set attempts to 0
    JS->>JS: Enable guess controls
    JS-->>User: Display new-game message
```

An unexpected exception while starting a game returns HTTP 500 in JSON form:

```json
{
  "message": "Internal server error"
}
```

## 7. Game State Management

- `GameHttpServer.start()` creates exactly one `GameService` instance.
- The service instance is shared by all requests accepted by the server process.
- `targetNumber` is generated in the range 1–100 when `GameService` is constructed and when `startNewGame()` is called.
- `attempts` begins at zero and increments for valid guesses.
- `gameOver` begins as false and becomes true after a correct guess or after an incorrect tenth valid guess.
- Valid guesses made after the game ends return the game-over response without incrementing attempts.
- No session or user identity is stored.
- No state is persisted outside the process.
- Stopping or restarting the application resets the game.

## 8. External Dependencies

### Runtime Dependencies

- Java SE 17.
- JDK HTTP server classes.
- Browser-provided HTTP and JavaScript runtime.
- No database.
- No application framework.
- No external REST service.

### Build and Test Dependencies

- Maven.
- JUnit Jupiter 5.10.2.
- Maven Compiler Plugin 3.13.0.
- Maven Surefire Plugin 3.2.5.
- Maven JAR Plugin 3.4.1.

### Development Configuration

`.mcp.json` contains GitHub and Jira MCP configuration. It is not used by the game runtime and does not affect API behavior.

## 9. Current Architectural Limitations

- The server binds only to `127.0.0.1`.
- The server uses a fixed five-thread executor.
- The target is not constructor-injected; tests currently use reflection to set and inspect `targetNumber` deterministically.
- One shared game state is used for all clients and requests.
- The application provides no per-user or per-session game state.
- No concurrent independent game sessions are supported.
- No database or persistent state is used.
- State is lost when the server process stops.
- Static resources are handled manually rather than by a framework.
- API JSON is assembled with `String.format` rather than a JSON library.
- The API does not enforce or validate JSON-specific request formats.
- The controller does not provide CORS configuration.
- Startup does not implement a formal shutdown lifecycle.
- The random target is not injectable, making deterministic service tests dependent on external guesses.

## Known Documentation Inconsistencies

The following README statements do not match the existing implementation:

- `README.md` refers to port `8080`.
  - `Main.java` starts the server on port `8081`.
- `README.md` refers to JAR `target/number-guessing-game-1.0.0.jar`.
  - `pom.xml` defines artifact `numberguessinggame` with version `1.0-SNAPSHOT`, producing `target/numberguessinggame-1.0-SNAPSHOT.jar`.

These discrepancies are documentation observations only and do not represent runtime changes or approved architectural decisions.

## Approval Record

The proposed baseline was approved by the human to document the existing architecture only. This approval does not approve application changes or architectural redesign.

---

# KAN-1 Approved Architecture

## Approval Status

**Status:** Approved

The human explicitly approved the previously presented Architecture Proposal for KAN-1, including its architectural decisions, assumptions, and trade-offs. All requirements open questions OQ-001 through OQ-007 are clarified and approved in `docs/requirements/doc.md`.

This is an architecture approval only. It does not authorize implementation, source-code modification, documentation changes outside this architecture document, or Jira activity.

## 1. Architecture Overview

KAN-1 extends the existing local, browser-based Number Guessing Game with a 10-valid-attempt limit. The implementation remains a lightweight layered application:

- HTML/CSS/vanilla JavaScript provides the browser presentation and mirrors the returned `gameOver` state.
- `GameHttpServer` provides JDK HTTP hosting and static-resource/API dispatch.
- `GameController` handles transport parsing and HTTP error responses.
- `GameService` is the authoritative owner of attempts, target, and game-over state.
- `GameResult` carries the response message and relevant game state.

The architecture adds no service, database, persistence mechanism, framework, or application dependency. Existing API shapes need not be expanded.

## 2. Architecture Goals

- Enforce a maximum of 10 valid guesses per game.
- Ensure invalid input does not consume an attempt.
- Preserve correct guessing behavior and the existing 1–100 range.
- Keep frontend and backend enforcement aligned.
- Preserve the existing technology stack and simple layering.
- Make attempt-limit behavior straightforward to test.
- Prevent frontend or backend processing of guesses after the game ends.
- Reset attempts, target, and `gameOver` when a game starts or restarts.

## 3. Architectural Style

The approved style remains a small **layered, monolithic application** with an in-process HTTP API and browser presentation. It is selected because it is consistent with the current implementation and avoids introducing framework or deployment complexity for a local game.

No microservice, API gateway, event system, database, or distributed coordination is justified by the requirements.

## 4. Technology Stack and Justification

| Technology | KAN-1 Use | Justification |
|---|---|---|
| Java SE 17 | Authoritative attempt-limit and game state logic | Existing runtime and implementation language; no migration is required |
| JDK `com.sun.net.httpserver` | HTTP hosting and API dispatch | Existing self-contained server; no framework dependency is needed |
| Maven | Build and test execution | Existing build tool; JUnit remains available for testability |
| JUnit Jupiter 5.10.2 | Boundary and state-transition testing | Existing test dependency; supports attempt 10, loss, win, restart, and invalid-input tests |
| HTML5/CSS3/vanilla JavaScript | Presentation, input feedback, and frontend guard | Existing browser stack; sufficient for validation and `gameOver` mirroring |

There are no new framework or runtime dependencies, no database, and no persistent storage.

## 5. System Component Diagram

```mermaid
flowchart LR
    User[Player]
    Frontend[HTML CSS and JavaScript]
    Server[GameHttpServer]
    Controller[GameController]
    Service[GameService]
    Result[GameResult]

    User --> Frontend
    Frontend -->|POST /api/guess| Server
    Frontend -->|POST /api/new-game| Server
    Server --> Controller
    Controller --> Service
    Service -->|target attempts gameOver result| Result
    Result --> Controller
    Controller --> Frontend
    Frontend -->|validation feedback and state mirroring| User
```

The browser may validate and guard submissions, but `GameService` remains authoritative.

## 6. Component Responsibilities

### Browser Frontend

- Reject blank, non-numeric, malformed, decimal, and out-of-range inputs before submission.
- Display validation feedback for invalid input.
- Do not increment or send an attempt for invalid input.
- Mirror `gameOver` from API state and disable or ignore further guess submission after end.
- Allow active-game restart.
- On restart, reset local attempt display and enable gameplay after a successful new-game response.
- Allow each valid repeated integer guess to be submitted and counted.

Frontend guards improve responsiveness but do not replace backend enforcement.

### `GameController`

- Parses plain-text guess bodies and translates parsing failures into existing validation HTTP 400 responses.
- Malformed or non-integer bodies remain controller parsing errors and return the existing HTTP 400 parsing response.
- Invokes `GameService` with any successfully parsed Java `int`; range rejection remains service behavior for active games only.
- Returns `GameResult` JSON without requiring mandatory API field or endpoint additions.
- Continues to handle server and method errors as described by the existing baseline.

### `GameService`

- Owns the target number, valid-attempt count, and `gameOver` state.
- Validates the 1–100 range only for active games.
- Checks `gameOver` before range validation and, for ended games, returns `"Game over! Start a new game."` for any Java `int` without changing attempts.
- Increment attempts only for valid guesses.
- Allows repeated valid guesses to count independently.
- Sets `gameOver` on a correct guess, including attempt 10.
- On an incorrect tenth valid guess, sets `gameOver` and returns the exact message:
  `Game over! You have used all 10 attempts.`
- Rejects further guesses after end without changing `attempts`.
- `startNewGame()` resets target, attempts, and `gameOver`, and may be invoked during an active or ended game.
- Keeps public state-changing operations synchronized for consistency.

### `GameResult`

- Continues to carry `message`, `attempts`, `correct`, and `gameOver`.
- No mandatory additional field is required.

## 7. Data Flow Diagram

```mermaid
sequenceDiagram
    actor Player
    participant JS as Browser JavaScript
    participant Controller as GameController
    participant Service as GameService

    Player->>JS: Enter guess
    JS->>JS: Validate blank, numeric, integer, malformed, and 1–100
    alt Invalid input
        JS-->>Player: Display validation feedback
    else Valid input and gameOver is false
        JS->>Controller: POST /api/guess
        Controller->>Controller: Parse plain-text integer
        Controller->>Service: guess(number)
        alt gameOver is already true
            Service-->>Controller: Post-game result for any parsed Java int, unchanged attempt count
        else attempts below 10
            Service->>Service: Increment valid attempts
            alt Guess correct
                Service->>Service: Set gameOver true
            else Guess incorrect and attempts is 10
                Service->>Service: Set gameOver true
            end
            Service-->>Controller: GameResult
        end
        Controller-->>JS: JSON state
        JS->>JS: Mirror attempts, message, and gameOver
    else Frontend gameOver is true
        JS-->>Player: Prevent guess submission
    end
```

Restart flow:

```mermaid
sequenceDiagram
    actor Player
    participant JS as Browser JavaScript
    participant Controller as GameController
    participant Service as GameService

    Player->>JS: Click New Game
    JS->>Controller: POST /api/new-game
    Controller->>Service: startNewGame()
    Service->>Service: Generate new target
    Service->>Service: Reset attempts to 0
    Service->>Service: Set gameOver false
    Service-->>Controller: Reset/new-game state
    Controller-->>JS: JSON state
    JS->>JS: Reset attempts and re-enable gameplay
```

No guess or restart data is persisted.

## 8. API and Integration Design

The existing endpoints remain sufficient:

- `POST /api/guess`
- `POST /api/new-game`
- Static resources

No mandatory API field or endpoint addition is approved. Existing `GameResult` fields may carry the required behavior:

- `attempts`
- `correct`
- `gameOver`
- `message`

Malformed or non-integer controller inputs retain HTTP 400 parsing feedback. Active-game values outside 1–100 retain HTTP 400 range feedback. Valid active-game guesses retain HTTP 200 JSON behavior. For an ended game, a successfully parsed Java `int`—including an out-of-range value—returns the existing post-game HTTP 200 response and does not change attempts. Unsupported methods and server failures retain existing baseline behavior.

The browser and backend must both classify a decimal as invalid. Malformed input must not be sent as a valid guess. The backend should continue to reject parsing failures even if frontend validation is bypassed.

## 9. Security Considerations

- Keep the service loopback-only as in the existing baseline.
- Do not add authentication or authorization; no stakeholder or external security requirement is confirmed.
- Treat all HTTP guess input as untrusted and perform server-side parsing and range validation.
- Do not expose the target number as an API field.
- Use exact validation and attempt-limit checks in `GameService`; frontend state is not trusted.
- Preserve static-resource path checks and JSON error handling.
- No secret, database credential, or persistent personal data is introduced.

## 10. Scalability and Performance Considerations

No additional non-functional or measurable performance targets are established. The existing fixed five-thread local server and shared in-process state remain unchanged.

The attempt counter is constant-time and introduces no storage or database work. No horizontal scaling is proposed. The existing shared state means behavior is process-wide rather than per-user or session-based; this limitation remains and is not expanded by KAN-1.

## 11. Architectural Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Frontend and backend enforce rules differently | Invalid or post-game guesses could produce inconsistent behavior | Mirror the same valid-integer and range rules; make `GameService` authoritative |
| Attempt count increments outside the service | Limit could be bypassed | Increment in one synchronized service path only for validated guesses |
| Incorrect game-over state on attempt 10 | Tenth incorrect guess could still allow more attempts or win incorrectly | Explicitly set `gameOver` when `attempts >= 10` and verify win-before-loss precedence |
| Correct guess on attempt 10 treated as loss | Requirement regression | In service flow, correct-guess outcome wins before evaluating exhaustion |
| Frontend stale `gameOver` state | User could submit an additional guess briefly | Disable controls locally and enforce unchanged post-end behavior in backend |
| Shared state across clients | One player could affect another | Preserve baseline limitation; do not claim per-user sessions |
| Restart race with active requests | State could reset during concurrent processing | Retain synchronized state-changing service operations |
| Adding fields or endpoints unnecessarily | Integration or test complexity | Keep existing API shape; no mandatory additions |

## 12. Assumptions and Dependencies

### Assumptions

- The existing player-facing behavior remains the context for KAN-1.
- The browser is the existing HTML/CSS/JavaScript client.
- The existing winning message is retained.
- No additional stakeholder identities or external integrations are confirmed.
- No per-user or per-session game state is required.

### Dependencies

- Existing `GameService` must support target generation, attempts, `gameOver`, and reset behavior.
- Existing frontend must expose the attempt count and game controls.
- Existing JDK, Maven, JUnit, and browser runtime remain available.
- The existing HTTP API remains usable for plain-text guesses and JSON state responses.

No external system or service is required.

## 13. Architecture Decisions

### AD-KAN1-01: Authoritative limit in `GameService`

**Decision:** `GameService` will enforce the maximum of 10 valid attempts and determine win/loss state.

**Rationale:** The backend is the trust boundary and must prevent frontend bypass. It also centralizes state transitions and testable behavior.

### AD-KAN1-02: Frontend mirrors `gameOver`

**Decision:** The browser will mirror `gameOver` and prevent further guess submission locally after end.

**Rationale:** It provides immediate feedback and avoids unnecessary API calls, while backend enforcement remains mandatory.

### AD-KAN1-03: Strict valid-guess classification

**Decision:** Blank, non-numeric, malformed, decimal, and out-of-range values are invalid and do not increment attempts. Repeated valid guesses count independently.

**Rationale:** This follows the approved clarifications and separates input validation from valid-attempt accounting.

### AD-KAN1-04: Attempt 10 precedence

**Decision:** A correct guess on attempt 10 wins; an incorrect guess on attempt 10 loses and uses the exact approved game-over message.

**Rationale:** This resolves the boundary-case precedence explicitly.

### AD-KAN1-05: Active restart

**Decision:** Restart remains available during active play and resets attempts to zero, generates a new target, and resets `gameOver`.

**Rationale:** It follows the approved requirements and supports normal game lifecycle management.

### AD-KAN1-06: Existing stack and APIs preserved

**Decision:** Retain Java SE 17, JDK HttpServer, Maven, HTML/CSS/vanilla JavaScript, JUnit, and the existing API concepts. Add no framework, dependency, database, persistence, or mandatory API field/endpoint.

**Rationale:** The change is behavioral and the approved requirements do not justify additional infrastructure or integration.

### AD-KAN1-07: Testability by state transition

**Decision:** Design verification around deterministic service states and boundaries: attempt 9, attempt 10 correct, attempt 10 incorrect, invalid inputs, post-game guesses (including out-of-range Java `int` values `101` after a win and `0` after a tenth-guess loss), repeated guesses, and restart.

**Rationale:** It makes the authoritative rules explicit without introducing test-only production dependencies. Random target generation may be isolated or otherwise controlled in tests where the existing implementation permits, but no new framework or architecture dependency is approved.

## 14. Open Questions

No outstanding requirements open questions remain.

All architecture questions for KAN-1 are resolved by the approved proposal and requirements clarifications:

- NFR/performance targets: none established.
- API additions: no mandatory fields or endpoints required.
- Persistence/session model: none required.
- Stakeholder identities: no additional identities established.
- Stakeholder dependencies: no external system dependencies established.