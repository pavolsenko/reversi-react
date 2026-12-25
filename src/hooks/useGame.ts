import { useCallback, useEffect, useState } from 'react';

import { SEARCH } from '@/constants/game';
import { searchMoves } from '@/helpers/game';
import { playMove, Session, startGame, undoTurn } from '@/helpers/session';
import { BLACK, Difficulty, WHITE } from '@/interfaces/game';

export function useGame(
    defaultDifficulty = Difficulty.EASY,
    active = true,
    initial?: Session,
) {
    const [session, setSession] = useState(
        () => initial ?? startGame(defaultDifficulty),
    );

    const onWhiteMove = useCallback((x: number, y: number) => {
        setSession((current) =>
            current.turn === WHITE ? playMove(current, { x, y }) : current,
        );
    }, []);

    useEffect(() => {
        if (!active || session.turn !== BLACK) return;

        const search = searchMoves(
            session.board,
            BLACK,
            session.difficulty,
            SEARCH.budget,
            session.legalMoves,
        );

        function advance() {
            const end = performance.now() + SEARCH.slice;

            do {
                const result = search.next();

                if (result.done) {
                    const move = result.value;

                    if (move) {
                        setSession((current) =>
                            current === session
                                ? playMove(current, move)
                                : current,
                        );
                    }

                    return;
                }
            } while (performance.now() < end);

            timer = setTimeout(advance, 0);
        }

        let timer = setTimeout(advance, SEARCH.delay);

        return () => clearTimeout(timer);
    }, [active, session]);

    function resetGame() {
        setSession((current) => startGame(defaultDifficulty, current.stats));
    }

    function setDifficulty(difficulty: Difficulty) {
        setSession((current) =>
            current.difficulty === difficulty
                ? current
                : { ...current, difficulty },
        );
    }

    return {
        ...session,
        session,
        resetGame,
        setDifficulty,
        onWhiteMove,
        undo: () => setSession(undoTurn),
        isGameOver: session.turn === null,
        isMoveInProgress: session.turn === BLACK,
        currentPlayer: session.turn,
    };
}
