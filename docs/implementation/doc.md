# Number Guessing Game — Implementation Documentation

## Document Scope

This document records the existing Number Guessing Game implementation and preserves the source-level details, behavior, and limitations of the current application.

It does not claim task IDs, approved requirements, implementation approvals, implementation plans, or test execution results.

## 1. Implementation Overview

The application is a Java SE 17 browser game that:

- Generates a random target number from 1 through 100.
- Accepts plain-text integer guesses through an HTTP API.
- Reports whether guesses are correct, too low, or too high.
- Tracks attempts.
- Starts a new game and resets state.
- Serves HTML, CSS, and JavaScript resources.

The implementation uses the JDK HTTP server. It has no database and no application framework dependencies.

## 2. Project Structure

```text
AINumberGuessingGame/
├── pom.xml
├── README.md
├── .gitignore
├── .mcp.json
├── .github/
│   ├── agents/
│   ├── hooks/
│   ├── instructions/
│   ├── skills/
│   └── copilot-instructions.md
├── src/
│   ├── main/
│   │   ├── java/com/gaminghub/
│   │   │   ├── Main.java
│   │   │   ├── controller/
│   │   │   │   └── GameController.java
│   │   │   ├── model/
│   │   │   │   └── GameResult.java
│   │   │   ├── server/
│   │   │   │   └── GameHttpServer.java
│   │   │   └── service/
│   │   │       └── GameService.java
│   │   └── resources/static/
│   │       ├── index.html
│   │       ├── css/
│   │       │   └── style.css
│   │       └── js/
│   │           └── game.js
│   └── test/
│       └── java/com/gaminghub/service/
│           └── GameServiceTest.java
└── docs/
    ├── architecture/doc.md
    ├── code-review/doc.md
    ├── design-review/doc.md
    ├── implementation/doc.md
    ├── implementation-planning/doc.md
    ├── orchestration/doc.md
    ├── pr/doc.md
    ├── requirements/doc.md
    └── verification/doc.md
```

Generated directories such as `target/` are build and test outputs and are not enumerated as source structure. The `.github/` and `docs/` directories contain repository tooling and SDLC documentation rather than application runtime components.

## 3. Maven Configuration

`pom.xml` defines:

- Group: `com.gaminghub`
- Artifact: `numberguessinggame`
- Version: `1.0-SNAPSHOT`
- Java release: 17
- UTF-8 source encoding
- JUnit Jupiter 5.10.2 as a test dependency
- Maven Compiler Plugin 3.13.0
- Maven Surefire Plugin 3.2.5
- Maven JAR Plugin 3.4.1
- Main class: `com.gaminghub.Main`

JUnit is the only declared dependency and is scoped to `test`.

## 4. Java Class Responsibilities

### `Main`

`Main.java` is the executable entry point.

```java
int port = 8081;
GameHttpServer server = new GameHttpServer(port);
server.start();
```

It:

- Creates `GameHttpServer` on port `8081`.
- Starts the server.
- Prints startup information.
- Prints startup exceptions to standard error.

### `GameHttpServer`

`GameHttpServer.java`:

- Binds to `127.0.0.1`.
- Creates one `GameService`.
- Registers `/api/` with `GameController`.
- Registers `/` with the static-resource handler.
- Uses `Executors.newFixedThreadPool(5)`.
- Starts the HTTP server.

```java
server = HttpServer.create(
    new InetSocketAddress("127.0.0.1", port),
    0
);

GameService gameService = new GameService();

server.createContext("/api/", new GameController(gameService));
server.createContext("/", this::serveStaticFiles);

server.setExecutor(Executors.newFixedThreadPool(5));
server.start();
```

The static handler:

- Maps `/` to `/static/index.html`.
- Maps other paths to `/static` plus the request path.
- Rejects normalized paths outside `/static/` or containing `..`.
- Returns 404 for missing resources.
- Adds `Cache-Control: no-cache`.
- Sets HTML, CSS, JavaScript, or generic content types.

### `GameController`

`GameController.java` implements `HttpHandler`.

Its `handle` method:

- Reads the HTTP method and path.
- Dispatches supported POST endpoints.
- Returns HTTP 405 for unsupported requests.
- Maps `IllegalArgumentException` to HTTP 400.
- Prints unexpected exceptions and maps them to HTTP 500.

```java
if ("POST".equalsIgnoreCase(method)
        && "/api/guess".equals(path)) {
    handleGuess(exchange);
} else if ("POST".equalsIgnoreCase(method)
        && "/api/new-game".equals(path)) {
    handleNewGame(exchange);
} else {
    sendResponse(exchange, 405,
        "{\"message\":\"Method not allowed\"}");
}
```

The response helper adds `Content-Type: application/json; charset=UTF-8`.

### `GameService`

`GameService.java` contains the game business logic.

It maintains:

- `targetNumber`
- `attempts`
- `gameOver`

All public methods are synchronized:

- `guess(int number)` is synchronized and changes game state.
- `startNewGame()` is synchronized and changes all game state.
- `getAttempts()` is synchronized and only reads the attempt count.

The constructor calls `startNewGame()`.

```java
public synchronized GameResult guess(int number) {
    // Process or reject the guess.
}

public synchronized void startNewGame() {
    // Generate a target and reset state.
}

public synchronized int getAttempts() {
    return attempts;
}
```

The state-changing and state-reading methods are distinguished as follows:

- State-changing: `guess`, `startNewGame`
- State-reading: `getAttempts`
- Constructor initialization: `GameService` calls `startNewGame` once while constructing the object

### `GameResult`

`GameResult.java` is an immutable Java record:

```java
public record GameResult(
    String message,
    int attempts,
    boolean correct,
    boolean gameOver
) {
}
```

## 5. Number Generation

A new game generates a target using:

```java
targetNumber = ThreadLocalRandom.current()
    .nextInt(1, 101);
```

This includes both endpoints:

- Minimum: `1`
- Maximum: `100`

Number generation occurs:

- In the `GameService` constructor.
- When `startNewGame()` is invoked.

## 6. Guess Validation and Processing

### Frontend Validation

The JavaScript:

- Trims characters through U+0020 from both ends to match the Java-style parsing expectation.
- Rejects empty input and values that do not match an optional-sign integer pattern.
- Converts the text with `Number` and rejects values that are not safe integers or outside the Java `int` range.
- Rejects values below 1.
- Rejects values above 100.
- Stops immediately if the local `gameOver` variable is true.

```javascript
const guess = guessInput.value.replace(
    /^[\u0000-\u0020]+|[\u0000-\u0020]+$/g,
    ""
);

if (guess === "" || !/^[+-]?\d+$/.test(guess)) {
    showMessage("Please enter a valid whole number.", "error");
    return;
}

const number = Number(guess);

if (!Number.isSafeInteger(number)
        || number < -2147483648
        || number > 2147483647) {
    showMessage("Please enter a valid whole number.", "error");
    return;
}

if (number < 1 || number > 100) {
    showMessage("Enter a number between 1 and 100.", "error");
    return;
}
```

After a response sets `gameOver` to true, the JavaScript disables both the guess input and submit button. Starting a new game sets the local `gameOver` guard to false and re-enables both controls.

### Server Parsing

The controller reads the body as UTF-8 text and parses it with `Integer.parseInt`:

```java
String body = new String(
    exchange.getRequestBody().readAllBytes(),
    StandardCharsets.UTF_8
).trim();

int number;

try {
    number = Integer.parseInt(body);
} catch (NumberFormatException e) {
    throw new IllegalArgumentException(
        "Please enter a valid number."
    );
}
```

### Range Validation

The range check is for active games. When `gameOver` is true, the game-over guard takes precedence for every parsed Java `int`, including values outside 1–100, and no range rejection occurs.

For an active game, the service rejects numbers outside 1–100:

```java
if (number < 1 || number > 100) {
    throw new IllegalArgumentException(
        "Enter a number between 1 and 100."
    );
}
```

### Guess Processing

After the game-over guard and, for active games, range validation have passed:

- A parsed Java `int` submitted after `gameOver` is true returns `"Game over! Start a new game."` without incrementing attempts. This includes out-of-range values such as `0` and `101`.
- A valid active-game guess increments the attempt count after the game-over guard and range validation have passed.
- If the guess equals the target, `gameOver` becomes true and the correct-guess response is returned. This correct-guess check takes precedence even on attempt 10.
- If the tenth guess is incorrect, `gameOver` becomes true and the exact loss message `"Game over! You have used all 10 attempts."` is returned.
- If the guess is below the target, a low-guess result is returned.
- If the guess is above the target, a high-guess result is returned.

```java
attempts++;

if (number == targetNumber) {
    gameOver = true;
    return new GameResult(
        "Congratulations! You guessed correctly!",
        attempts,
        true,
        true
    );
}

if (attempts == 10) {
    gameOver = true;
    return new GameResult(
        "Game over! You have used all 10 attempts.",
        attempts,
        false,
        true
    );
}

if (number < targetNumber) {
    return new GameResult(
        "Too Low! Try a higher number.",
        attempts,
        false,
        false
    );
}

return new GameResult(
    "Too High! Try a lower number.",
    attempts,
    false,
    false
);
```

## 7. Attempt Count Management

- Attempts begin at zero.
- `guess` increments attempts for valid guesses.
- Invalid active-game numbers do not increment attempts.
- `startNewGame` resets attempts to zero.
- Guesses after game completion do not increment attempts for any parsed Java `int`, including out-of-range values.
- Guesses made after completion return the existing attempt count and `"Game over! Start a new game."`
- `getAttempts` returns the current count.
- An incorrect tenth valid guess ends the game and retains the attempt count at 10.

After the game has ended, any parsed Java `int` guess returns:

```json
{
  "message": "Game over! Start a new game.",
  "attempts": 1,
  "correct": false,
  "gameOver": true
}
```

The attempt value is returned unchanged in this state.

## 8. Game Completion and Reset Logic

A correct guess returns:

```json
{
  "message": "Congratulations! You guessed correctly!",
  "attempts": 1,
  "correct": true,
  "gameOver": true
}
```

It sets `gameOver` to true.

An incorrect tenth valid guess takes precedence over low/high feedback and returns:

```json
{
  "message": "Game over! You have used all 10 attempts.",
  "attempts": 10,
  "correct": false,
  "gameOver": true
}
```

This sets `gameOver` to true. A correct guess on attempt 10 instead returns the correct-win result and still sets `gameOver` to true.

Parsed Java `int` guesses submitted after the game has ended do not increment or change `attempts`, even when outside 1–100; they return the existing count with `"Game over! Start a new game."` and `gameOver: true`.

A low guess returns:

```json
{
  "message": "Too Low! Try a higher number.",
  "attempts": 1,
  "correct": false,
  "gameOver": false
}
```

A high guess returns:

```json
{
  "message": "Too High! Try a lower number.",
  "attempts": 1,
  "correct": false,
  "gameOver": false
}
```

A new game:

```java
targetNumber = ThreadLocalRandom.current()
    .nextInt(1, 101);
attempts = 0;
gameOver = false;
```

The frontend resets:

- `attempts` display to `0`
- the input value
- input and submit controls
- the displayed message
- input focus

## 9. API Implementation

### `POST /api/guess`

Request:

```text
POST /api/guess
Content-Type: text/plain

50
```

The controller does not validate `Content-Type`; it reads the body as text.

#### Success: Too Low

HTTP 200:

```json
{
  "message": "Too Low! Try a higher number.",
  "attempts": 1,
  "correct": false,
  "gameOver": false
}
```

#### Success: Too High

HTTP 200:

```json
{
  "message": "Too High! Try a lower number.",
  "attempts": 1,
  "correct": false,
  "gameOver": false
}
```

#### Success: Correct Guess

HTTP 200:

```json
{
  "message": "Congratulations! You guessed correctly!",
  "attempts": 1,
  "correct": true,
  "gameOver": true
}
```

#### Game Already Over

HTTP 200:

```json
{
  "message": "Game over! Start a new game.",
  "attempts": 1,
  "correct": false,
  "gameOver": true
}
```

This post-game response applies to any parsed Java `int`, including out-of-range values. It preserves the existing winning or losing attempt count and does not increment attempts.

#### Non-Integer Input

HTTP 400:

```json
{
  "message": "Please enter a valid number."
}
```

#### Number Below 1 or Above 100

HTTP 400:

```json
{
  "message": "Enter a number between 1 and 100."
}
```

#### Unexpected Server Error

HTTP 500:

```json
{
  "message": "Internal server error"
}
```

### `POST /api/new-game`

Request:

```text
POST /api/new-game
```

No request body is required.

Success response, HTTP 200:

```json
{
  "message": "New game started!",
  "attempts": 0
}
```

Implementation:

```java
gameService.startNewGame();

sendResponse(exchange, 200,
    "{\"message\":\"New game started!\"," +
    "\"attempts\":0}");
```

### Unsupported API Request

HTTP 405:

```json
{
  "message": "Method not allowed"
}
```

This response is used for unsupported methods or paths reaching the API context.

### Static Resources

- `GET /` serves `index.html`.
- Valid `/css/...` and `/js/...` resources are served from `/static`.
- Missing resources return HTTP 404 without a response body.
- Unsafe or normalized-outside-static paths return HTTP 404.

## 10. Exception Handling

- `NumberFormatException` during request parsing becomes `IllegalArgumentException`.
- `IllegalArgumentException` becomes HTTP 400.
- Unexpected exceptions become HTTP 500.
- Unexpected exceptions are printed to standard error.
- The HTTP 500 response exposes only `"Internal server error"`.
- Startup exceptions are printed to standard error.
- Frontend empty, invalid, and range violations are intercepted before API submission.
- Frontend network failures display connection or new-game error messages.

## 11. Frontend Implementation

### HTML

`index.html` defines:

- Number Guessing Game heading.
- Range labels 1 and 100.
- Numeric input.
- Submit guess button.
- Message area.
- Attempts display.
- New-game button.
- Links to CSS and JavaScript resources.

### JavaScript

`game.js`:

- Reads DOM elements.
- Trims characters through U+0020, accepts an optional sign only with a digits-only pattern, and validates a Java-style integer range plus the 1–100 input range.
- Uses a local `gameOver` guard to ignore submissions after a completed game.
- Calls `/api/guess` using `fetch`.
- Sends plain-text guess bodies.
- Calls `/api/new-game`.
- Updates attempts.
- Updates message styles.
- Disables both the guess input and submit button after correct or game-over results.
- Sets `gameOver` back to false and re-enables both controls when starting a new game.
- Supports Enter-key submission.

### CSS

`style.css` implements:

- Responsive centered layout.
- Card presentation.
- Gradient background.
- Input and button styling.
- Disabled controls.
- Normal, success, and error message styles.

## 12. Existing Unit Test Scenarios

`GameServiceTest.java` contains 16 `@Test` methods covering:

1. Starting a new game with zero attempts.
2. Rejecting `0` and retaining zero attempts.
3. Rejecting `101` and retaining zero attempts.
4. Accepting the minimum boundary `1`.
5. Accepting the middle range boundary `50`.
6. Accepting the maximum boundary `100`.
7. Incrementing attempts after a valid guess.
8. Resetting attempts with `startNewGame()`.
9. Returning a non-null `GameResult` with the first attempt count.
10. Completing a real winning guess via reflection-controlled target `50`, then submitting out-of-range `101` and asserting `"Game over! Start a new game."`, the unchanged winning attempt count (normally `1`), `correct == false`, and `gameOver == true`.
11. Winning on each attempt from 1 through 9.
12. Winning on the correct guess at attempt 10.
13. Losing on an incorrect tenth guess, then submitting out-of-range `0` after game-over and asserting `"Game over! Start a new game."` while preserving 10 attempts.
14. Counting repeated valid guesses individually.
15. Resetting an active game and allowing another guess.
16. Resetting an ended game and allowing another guess.

For deterministic scenarios, the test class uses reflection to read and set the private `targetNumber` field. This is test setup and inspection only; it is not a production constructor-injection mechanism.

## 13. Build and Execution Commands

Build the application:

```bash
mvn clean package
```

Run unit tests:

```bash
mvn test
```

The Maven artifact is:

```text
numberguessinggame-1.0-SNAPSHOT.jar
```

The JAR is written by Maven under:

```text
target/numberguessinggame-1.0-SNAPSHOT.jar
```

Run the application:

```bash
java -jar target/numberguessinggame-1.0-SNAPSHOT.jar
```

The existing implementation starts on port `8081`, so its application URL is:

```text
http://localhost:8081
```

No build or test command was executed during this documentation review.

## 14. Known Implementation Limitations

- One shared `GameService` instance represents one game across all server requests.
- There is no session or user identity.
- Independent concurrent games are not supported.
- Game state is not persisted.
- State resets when the server process stops.
- The target number has no production constructor-injection mechanism.
- Tests use reflection to set or inspect `targetNumber` deterministically.
- The post-game test performs an actual winning guess before asserting post-game behavior.
- The server binds only to `127.0.0.1`.
- The HTTP executor uses five fixed threads.
- Static resources are manually resolved.
- JSON is constructed with `String.format`.
- `Content-Type` is not validated.
- CORS is not configured.
- No formal shutdown lifecycle is implemented.
- The README currently lists port `8080` and JAR `target/number-guessing-game-1.0.0.jar`, which differ from the implementation.