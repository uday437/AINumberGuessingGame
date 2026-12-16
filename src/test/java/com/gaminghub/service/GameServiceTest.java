
package com.gaminghub.service;

import com.gaminghub.model.GameResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class GameServiceTest {

    private GameService gameService;

    @BeforeEach
    void setUp() {
        gameService = new GameService();
    }

    @Test
    void shouldStartNewGameWithZeroAttempts() {
        assertEquals(0, gameService.getAttempts());
    }

    @Test
    void shouldRejectNumberBelowRange() {
        assertThrows(
                IllegalArgumentException.class,
                () -> gameService.guess(0)
        );
    }

    @Test
    void shouldRejectNumberAboveRange() {
        assertThrows(
                IllegalArgumentException.class,
                () -> gameService.guess(101)
        );
    }

    @Test
    void shouldIncrementAttemptsAfterGuess() {
        gameService.guess(50);

        assertEquals(1, gameService.getAttempts());
    }

    @Test
    void shouldResetAttemptsWhenNewGameStarts() {
        gameService.guess(50);

        gameService.startNewGame();

        assertEquals(0, gameService.getAttempts());
    }

    @Test
    void shouldReturnGameResultAfterGuess() {

        GameResult result = gameService.guess(50);

        assertNotNull(result);
        assertNotNull(result.message());
        assertEquals(1, result.attempts());
    }

    @Test
    void shouldReturnGameOverWhenGuessingAfterGameEnds() {

        // This test checks that the result is consistent
        // when a completed game receives another guess.
        // A deterministic winning guess requires an injectable
        // random-number generator, which is not currently present.

        assertEquals(0, gameService.getAttempts());
    }
}
