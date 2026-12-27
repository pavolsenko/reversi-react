import { useCallback, useEffect, useState, useRef } from 'react';
import { AppState } from 'react-native';

import { BoardId } from '@/constants/boards';
import { toggleFavorite, visitBoard } from '@/helpers/collection';
import { SEARCH } from '@/constants/game';
import { searchMoves } from '@/helpers/game';
import {
    playMove,
    rematchGame,
    Session,
    startGame,
    undoTurn,
    tick,
} from '@/helpers/session';
import { BLACK, Difficulty, WHITE, Mode } from '@/interfaces/game';

export function useGame(
    defaultDifficulty = Difficulty.EASY,
    active = true,
    initial?: Session,
) {
    const [session, setSession] = useState(
        () => initial ?? startGame(defaultDifficulty),
    );
    const lastTick = useRef<number | null>(null);

    const { board, turn, legalMoves, difficulty, mode, local } = session;
    const timeLeft = turn ? session.remaining[turn] : 0;

    const updateClock = useCallback(() => {
        if (lastTick.current === null) return;

        const now = performance.now();
        const elapsed = Math.floor(now - lastTick.current);

        lastTick.current += elapsed;
        setSession((current) =>
            current.board === board ? tick(current, elapsed) : current,
        );
    }, [board]);

    const onWhiteMove = useCallback(
        (x: number, y: number) => {
            updateClock();
            setSession((current) =>
                current.turn === WHITE || current.local
                    ? playMove(current, { x, y })
                    : current,
            );
        },
        [updateClock],
    );

    useEffect(() => {
        if (!active || !turn) return;

        lastTick.current = performance.now();

        function pause() {
            updateClock();
            lastTick.current = null;
        }

        if (mode === 'blitz') return pause;

        const subscription = AppState.addEventListener('change', (state) => {
            if (state !== 'active') pause();
            else if (lastTick.current === null)
                lastTick.current = performance.now();
        });

        if (
            AppState.currentState === 'background' ||
            AppState.currentState === 'inactive'
        )
            lastTick.current = null;

        return () => {
            subscription.remove();
            pause();
        };
    }, [active, mode, turn, updateClock]);

    useEffect(() => {
        if (!active || mode !== 'blitz' || !turn) return;

        const interval = setInterval(updateClock, 1000);
        const deadline = setTimeout(updateClock, timeLeft);

        return () => {
            clearInterval(interval);
            clearTimeout(deadline);
        };
    }, [active, mode, turn, timeLeft, updateClock]);

    useEffect(() => {
        if (!active || turn !== BLACK || local) return;

        const delay =
            mode === 'blitz'
                ? Math.min(SEARCH.delay, timeLeft / 10)
                : SEARCH.delay;
        const budget =
            mode === 'blitz'
                ? Math.min(SEARCH.budget, timeLeft / 5)
                : SEARCH.budget;
        const search = searchMoves(
            board,
            BLACK,
            difficulty,
            budget,
            legalMoves,
            mode === 'reverse',
            mode,
        );

        function advance() {
            const end = performance.now() + SEARCH.slice;

            do {
                const result = search.next();

                if (!result.done) continue;

                const move = result.value;
                if (!move) return;

                updateClock();
                setSession((current) =>
                    current.board === board ? playMove(current, move) : current,
                );

                return;
            } while (performance.now() < end);

            timer = setTimeout(advance, 0);
        }

        let timer = setTimeout(advance, delay);

        return () => clearTimeout(timer);
    }, [
        active,
        board,
        difficulty,
        legalMoves,
        local,
        mode,
        turn,
        timeLeft,
        updateClock,
    ]);

    function resetGame(
        boardId?: BoardId,
        newMode: Mode = 'standard',
        puzzle = 0,
        multiplayer = false,
    ) {
        setSession((current) => {
            if (!boardId)
                return startGame(
                    current.difficulty,
                    current.stats,
                    current.boardId,
                    current.mode,
                    current.puzzle,
                    current.collection,
                    current.local,
                    current.custom,
                );

            const level =
                newMode === 'endurance' ? Difficulty.EASY : defaultDifficulty;

            return startGame(
                level,
                current.stats,
                boardId,
                newMode,
                puzzle,
                newMode === 'puzzle'
                    ? current.collection
                    : visitBoard(current.collection, boardId),
                multiplayer,
            );
        });
    }

    function setDifficulty(difficulty: Difficulty) {
        setSession((current) =>
            current.difficulty === difficulty
                ? current
                : {
                      ...current,
                      difficulty,
                      medalLevel: current.history.length
                          ? Math.min(current.medalLevel, difficulty)
                          : difficulty,
                  },
        );
    }

    return {
        ...session,
        session,
        resetGame,
        toggleFavorite: (id: BoardId) =>
            setSession((current) => ({
                ...current,
                collection: toggleFavorite(current.collection, id),
            })),
        rematch: () => setSession(rematchGame),
        setDifficulty,
        onWhiteMove,
        undo: () => {
            updateClock();
            setSession(undoTurn);
        },
        isGameOver: session.turn === null,
        isMoveInProgress: session.turn === BLACK && !local,
        currentPlayer: session.turn,
    };
}
