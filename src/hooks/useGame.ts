import { countItemsOnBoard, getStartGame, isValidMove } from '@/helpers/board';
import { useEffect, useState } from 'react';
import { applyMoveForPlayer, nextPlayer, searchMoves } from '@/helpers/game';
import { BLACK, Difficulty, Board, Player, WHITE } from '@/interfaces/game';

interface UseGame {
    resetGame: () => void;
    isGameOver: boolean;
    onWhiteMove: (x: number, y: number) => void;
    currentPlayer: Player;
    board: Board;
    whiteCount: number;
    blackCount: number;
    difficulty: Difficulty;
    setDifficulty: (difficulty: Difficulty) => void;
    isMoveInProgress: boolean;
}

export function useGame(defaultDifficulty = Difficulty.EASY): UseGame {
    const [board, setBoard] = useState(getStartGame);
    const [last, setLast] = useState<Player>(BLACK);
    const [difficulty, setDifficulty] = useState(defaultDifficulty);
    const turn = nextPlayer(board, last);

    function onWhiteMove(x: number, y: number) {
        const move = { x, y };
        if (turn !== WHITE || !isValidMove(board, move, WHITE)) return;
        setBoard(applyMoveForPlayer(board, WHITE, move));
        setLast(WHITE);
    }

    useEffect(() => {
        if (turn !== BLACK) return;
        const search = searchMoves(board, BLACK, difficulty);
        function advance() {
            const end = performance.now() + 8;
            do {
                const result = search.next();
                if (result.done) {
                    if (result.value) {
                        setBoard(
                            applyMoveForPlayer(board, BLACK, result.value),
                        );
                        setLast(BLACK);
                    }
                    return;
                }
            } while (performance.now() < end);
            timer = setTimeout(advance, 0);
        }
        let timer = setTimeout(advance, 150);
        return () => clearTimeout(timer);
    }, [turn, board, difficulty]);

    function resetGame() {
        setDifficulty(defaultDifficulty);
        setBoard(getStartGame());
        setLast(BLACK);
    }

    return {
        resetGame,
        isGameOver: turn === null,
        onWhiteMove,
        board,
        whiteCount: countItemsOnBoard(board, WHITE),
        blackCount: countItemsOnBoard(board, BLACK),
        currentPlayer: turn ?? last,
        difficulty,
        setDifficulty,
        isMoveInProgress: turn === BLACK,
    };
}
