import { playMove, startGame } from '@/helpers/session';
import { boardIds } from '@/constants/boards';
import {
    getStartGame,
    parseLayout,
    getValidMovesForPlayer,
    isValidMove,
} from '@/helpers/board';
import {
    applyMoveForPlayer,
    nextTurn,
    searchMoves,
    searchScore,
    scores,
} from '@/helpers/game';
import {
    GameMode,
    BLACK,
    WHITE,
    VOID,
    EMPTY,
    Difficulty,
    difficultyLevels,
    Board,
} from '@/interfaces/game';

function finish<T>(search: Generator<void, T>): T {
    let result = search.next();

    while (!result.done) {
        result = search.next();
    }

    return result.value;
}

function negamax(...args: Parameters<typeof searchScore>) {
    return finish(searchScore(...args));
}

function findBestMoveForPlayer(...args: Parameters<typeof searchMoves>) {
    return finish(searchMoves(...args));
}

const searchBudgetMs = 10;

it.each(boardIds)('finds legal replies at every difficulty on %s', (id) => {
    const board = getStartGame(id);
    const opening = getValidMovesForPlayer(board, WHITE)[0];
    const moved = applyMoveForPlayer(board, WHITE, opening);
    const replies = getValidMovesForPlayer(moved, BLACK);

    for (const level of difficultyLevels) {
        expect(replies).toContainEqual(
            findBestMoveForPlayer(moved, BLACK, level, searchBudgetMs),
        );
    }
});

describe('game', () => {
    describe('applyMoveForPlayer', () => {
        it('flips the opponent pieces in one direction', () => {
            const board = getStartGame();
            const newBoard = applyMoveForPlayer(board, BLACK, { x: 2, y: 3 });
            expect(newBoard[3][3]).toBe(BLACK);
        });

        it('does not mutate original board', () => {
            const board = getStartGame();
            const boardCopy = structuredClone(board);
            applyMoveForPlayer(board, BLACK, { x: 2, y: 3 });
            expect(board).toEqual(boardCopy);
        });
    });

    it('passes back to black and ends when neither player can move', () => {
        const board: Board = Array.from({ length: 8 }, () =>
            Array(8).fill(BLACK),
        );
        board[0][0] = EMPTY;
        board[0][1] = WHITE;
        expect(nextTurn(board, BLACK).turn).toBe(BLACK);
        expect(findBestMoveForPlayer(board, WHITE, Difficulty.HARD)).toBeNull();
        const end = applyMoveForPlayer(board, BLACK, { x: 0, y: 0 });
        expect(nextTurn(end, BLACK).turn).toBeNull();
        expect(negamax(board, 1, -Infinity, Infinity, WHITE)).toBe(
            -negamax(end, 0, -Infinity, Infinity, BLACK),
        );
    });

    it('takes a corner on medium and returns a legal fallback at timeout', () => {
        const board = getStartGame();
        board[0][1] = WHITE;
        board[0][2] = BLACK;
        expect(findBestMoveForPlayer(board, BLACK, Difficulty.MEDIUM)).toEqual({
            x: 0,
            y: 0,
        });
        expect(findBestMoveForPlayer(board, BLACK, Difficulty.HARD, 0)).toEqual(
            { x: 0, y: 0 },
        );
    });

    it('chooses randomly among legal moves on easy', () => {
        const board = getStartGame();
        const moves = getValidMovesForPlayer(board, BLACK);
        const random = jest
            .spyOn(Math, 'random')
            .mockReturnValueOnce(0)
            .mockReturnValueOnce(0.999);
        try {
            expect(
                findBestMoveForPlayer(board, BLACK, Difficulty.EASY),
            ).toEqual(moves[0]);
            expect(
                findBestMoveForPlayer(board, BLACK, Difficulty.EASY),
            ).toEqual(moves.at(-1));
        } finally {
            random.mockRestore();
        }
    });

    it('looks beyond the immediate corner on hard to improve the final margin', () => {
        const fields = { w: WHITE, b: BLACK, e: EMPTY } as const;
        const board: Board = [
            'wwwwwwwb',
            'wwwwwwwb',
            'wwwwwwwb',
            'wbbbwwwb',
            'wbwbwwwb',
            'wwbwbwwb',
            'wwwwwwwe',
            'bbbweeee',
        ].map((row) =>
            Array.from(row, (c) => fields[c as keyof typeof fields]),
        );
        const medium = findBestMoveForPlayer(board, BLACK, Difficulty.MEDIUM)!;
        const hard = findBestMoveForPlayer(
            board,
            BLACK,
            Difficulty.HARD,
            Infinity,
        )!;
        expect(medium).toEqual({ x: 7, y: 7 });
        expect(hard).toEqual({ x: 7, y: 6 });
        const margin = (move: typeof hard) =>
            -negamax(
                applyMoveForPlayer(board, BLACK, move),
                4,
                -Infinity,
                Infinity,
                WHITE,
            );
        expect(margin(hard)).toBeGreaterThan(margin(medium));
    });
});

it('reuses exact evaluations without changing the search result', () => {
    const board = getStartGame();
    const table = new Map<string, number>();
    const expected = negamax(board, 4, -Infinity, Infinity, WHITE);

    expect(negamax(board, 4, -Infinity, Infinity, WHITE, Infinity, table)).toBe(
        expected,
    );
    expect(table.size).toBeGreaterThan(0);
    expect(negamax(board, 4, -Infinity, Infinity, WHITE, Infinity, table)).toBe(
        expected,
    );
    expect(negamax(board, 3, -Infinity, Infinity, BLACK, Infinity, table)).toBe(
        negamax(board, 3, -Infinity, Infinity, BLACK),
    );
});

it('reconsiders a diagonal square once the corner is secured', () => {
    const board = parseLayout([
        '######',
        '######',
        '#BBB##',
        '##WW##',
        '##W###',
        '######',
    ]);
    const diagonal = { x: 1, y: 1 };

    expect(isValidMove(board, diagonal, WHITE)).toBe(true);
    expect(
        findBestMoveForPlayer(board, WHITE, Difficulty.MEDIUM, Infinity),
    ).not.toEqual(diagonal);
    board[0][0] = WHITE;
    expect(
        findBestMoveForPlayer(board, WHITE, Difficulty.MEDIUM, Infinity),
    ).toEqual(diagonal);
});

it('prefers the less exposed opening on Mini', () => {
    const board = parseLayout([
        '######',
        'W#####',
        '#WBB##',
        '#WWB##',
        '####B#',
        '######',
    ]);

    expect(
        findBestMoveForPlayer(board, WHITE, Difficulty.MEDIUM, Infinity),
    ).toEqual({ x: 3, y: 1 });
});

it('chooses opposite winning moves in standard and Reverse endgames', () => {
    const board = parseLayout([
        'BBBBBB',
        'B#B#BB',
        'BBWBWB',
        'BBBWBB',
        'BBWBWW',
        'WWWWWW',
    ]);

    expect(
        findBestMoveForPlayer(board, WHITE, Difficulty.HARD, Infinity),
    ).toEqual({ x: 3, y: 1 });
    expect(
        findBestMoveForPlayer(
            board,
            WHITE,
            Difficulty.HARD,
            Infinity,
            undefined,
            true,
        ),
    ).toEqual({ x: 1, y: 1 });
});

it('stops captures at missing fields while flipping in another direction', () => {
    const board = parseLayout(['WB.B#', '####B', '####W', '#####']);
    const move = { x: 4, y: 0 };

    expect(isValidMove(board, { x: 2, y: 0 }, WHITE)).toBe(false);
    expect(isValidMove(board, move, WHITE)).toBe(true);

    const next = applyMoveForPlayer(board, WHITE, move);

    expect(next[3][0]).toBe(BLACK);
    expect(next[2][0]).toBe(VOID);
    expect(next[4][1]).toBe(WHITE);
    expect(
        isValidMove(
            parseLayout(['WB.B#', '#####', '#####', '#####']),
            move,
            WHITE,
        ),
    ).toBe(false);
});

it('scores corners, edges, interior squares and marked targets separately', () => {
    const board = getStartGame();
    board[0][0] = WHITE;
    board[0][4] = BLACK;
    board[2][2] = BLACK;

    expect(scores(board, GameMode.TERRITORY)).toEqual({
        whiteCount: 7,
        blackCount: 5,
    });
    expect(scores(board, GameMode.DOMINATION)).toEqual({
        whiteCount: 0,
        blackCount: 1,
    });
});

it('propagates unexpected search failures instead of reporting a timeout', () => {
    const search = searchMoves(getStartGame(), WHITE, Difficulty.MEDIUM);
    expect(search.next().done).toBe(false);
    const error = new Error('search failed');
    expect(() => search.throw(error)).toThrow(error);
});

it('returns a legal middle-game move when both sides still have options', () => {
    let game = startGame(Difficulty.MEDIUM);
    const middleGamePly = 30;

    while (game.turn && game.history.length < middleGamePly) {
        game = playMove(game, game.legalMoves[0]);
    }
    expect(game.history).toHaveLength(middleGamePly);
    expect(game.legalMoves).toContainEqual(
        findBestMoveForPlayer(
            game.board,
            game.turn!,
            Difficulty.MEDIUM,
            Infinity,
        ),
    );
});

it('takes the higher scoring corner when playing Territory', () => {
    const board = getStartGame();
    board[0][1] = BLACK;
    board[0][2] = WHITE;
    const move = findBestMoveForPlayer(
        board,
        WHITE,
        Difficulty.MEDIUM,
        Infinity,
        undefined,
        false,
        GameMode.TERRITORY,
    );
    expect(move).toEqual({ x: 0, y: 0 });
});
