import { countItemsOnBoard, getStartGame, isValidMove } from '@/helpers/board';
import { useEffect, useState } from 'react';
import {
    applyMoveForPlayer,
    nextPlayer,
    findBestMoveForPlayer,
} from '@/helpers/game';
import {
    BLACK,
    Difficulty,
    Board,
    Player,
    WHITE,
    Move,
} from '@/interfaces/game';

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

export function useGame(): UseGame {
    const [board, setBoard] = useState(getStartGame);
    const [last, setLast] = useState<Player>(BLACK);
    const [difficulty, setDifficulty] = useState(Difficulty.EASY);
    const turn = nextPlayer(board, last);

    function onWhiteMove(x: number, y: number) {
        const move = { x, y };
        if (turn !== WHITE || !isValidMove(board, move, WHITE)) return;
        setBoard(applyMoveForPlayer(board, WHITE, move));
        setLast(WHITE);
    }

    useEffect(() => {
        if (turn !== BLACK) return;
        let worker: Worker | undefined;
        let active = true;
        function play(move: Move | null) {
            if (!active || !move) return;
            active = false;
            worker?.terminate();
            setBoard(applyMoveForPlayer(board, BLACK, move));
            setLast(BLACK);
        }
        function fallback() {
            play(findBestMoveForPlayer(board, BLACK, Difficulty.MEDIUM));
        }
        const timer = setTimeout(() => {
            if (difficulty !== Difficulty.HARD) {
                play(findBestMoveForPlayer(board, BLACK, difficulty));
                return;
            }
            try {
                worker = new Worker(
                    new URL('../helpers/minmax.worker.ts', import.meta.url),
                    { type: 'module' },
                );
                worker.onmessage = ({ data }: MessageEvent<Move>) => play(data);
                worker.onerror = fallback;
                worker.postMessage(board);
            } catch {
                fallback();
            }
        }, 0);
        return () => {
            active = false;
            clearTimeout(timer);
            worker?.terminate();
        };
    }, [turn, board, difficulty]);

    function resetGame() {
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
