# AINumberGuessingGame
This number guessing game features an AI pipeline where agents update requirements.md from JIRA, design architecture.md, log findings in design-review.md, and document impl-plan.md. Agents then implement human-approved GHCP changes, review code, run unit and integration tests, verify final output, and create a PR.

# Number Guessing Game

A simple browser-based Number Guessing Game built using
Java SE 17, Maven, HTML, CSS and JavaScript.

## Technology Stack

- Java SE 17+
- Maven
- JDK Built-in HTTP Server
- HTML5
- CSS3
- Vanilla JavaScript
- JUnit 5

## Prerequisites

1. Java 17 or above
2. Maven 3.8 or above

Verify installation:

```bash
java -version
mvn -version
```

## Run the Application

Step 1: Clone the repository.

```bash
git clone <your-github-repository-url>
```

Step 2: Navigate to the project directory.

```bash
cd number-guessing-game
```

Step 3: Build the project.

```bash
mvn clean package
```

Step 4: Run the application.

```bash
java -jar target/number-guessing-game-1.0.0.jar
```

Step 5: Open your browser.

```text
http://localhost:8080
```

## Run Unit Tests

```bash
mvn test
```

## API Endpoints

### Submit Guess

POST /api/guess

Request body:

```text
50
```

### Start New Game

POST /api/new-game

## Project Architecture

- Main: Application entry point
- Server: HTTP server configuration
- Controller: HTTP request handling
- Service: Game business logic
- Model: Game response model
- Resources: Frontend HTML, CSS and JavaScript
- Test: Unit tests

## Notes

The initial implementation maintains one game state
per running server process. It is intended for local
single-user gameplay, not concurrent multi-user sessions.

The application does not require a database.



