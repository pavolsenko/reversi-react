import { BoardName, GameResult } from '@/constants/game';
import { squareLabel } from '@/helpers/board';
import { searchMoves, squareValue } from '@/helpers/game';
import { GameMode, Difficulty, VOID, BLACK } from '@/interfaces/game';
import { dailyCode, dailyDateLabel, dailySession } from '@/helpers/daily';
import {
    playMove,
    serializeGame,
    startGame,
    Session,
    result,
} from '@/helpers/session';

it('preserves the local leap day when formatting a daily code', () => {
    const date = new Date(2024, 1, 29, 23, 59);
    const code = dailyCode(date);

    expect(code).toBe('20240229');
    expect(dailyDateLabel(code, 'sk')).toBe(
        date.toLocaleDateString('sk', { dateStyle: 'medium' }),
    );
});

it('keeps Persian daily labels on the same Gregorian date as the calendar', () => {
    const date = new Date(2026, 2, 21);
    expect(dailyDateLabel(dailyCode(date), 'fa')).toBe(
        date.toLocaleDateString('fa', {
            calendar: 'gregory',
            dateStyle: 'medium',
        }),
    );
});

it('restores a matching challenge and rejects progress from another day', () => {
    const initial = dailySession('20260101');
    const played = playMove(initial, initial.legalMoves[0]);
    const saved = serializeGame(played);

    expect(dailySession('20260101', saved)).toEqual(played);
    expect(dailySession('20260102', saved)).toEqual(dailySession('20260102'));
});

it('rotates weekly puzzles and rejects a different puzzle at the same difficulty', () => {
    const first = dailySession('20260107');
    const later = dailySession('20260128');

    expect(first).toMatchObject({
        mode: GameMode.PUZZLE,
        boardId: BoardName.MINI,
    });
    expect(later.mode).toBe(GameMode.PUZZLE);
    expect(later.difficulty).toBe(first.difficulty);
    expect(later.puzzle).not.toBe(first.puzzle);
    expect(dailySession('20260128', serializeGame(first))).toEqual(later);
});

const affectedDate = '20261228';

it('replaces the impossible Cross challenge even when it was saved mid-game', () => {
    const broken = startGame(
        Difficulty.MEDIUM,
        undefined,
        'cross',
        GameMode.DOMINATION,
    );
    const game = dailySession(
        affectedDate,
        serializeGame(playMove(broken, broken.legalMoves[0])),
    );
    expect(game).toEqual(
        startGame(
            Difficulty.MEDIUM,
            undefined,
            BoardName.CLASSIC,
            GameMode.DOMINATION,
        ),
    );
});

const rotationDays = 462;

const maxStrategies = 32;

function hasWinningLine(initial: Session) {
    for (let strategy = 0; strategy < maxStrategies; strategy++) {
        let game = initial;
        while (game.turn) {
            const index =
                (strategy * (game.history.length + 1)) % game.legalMoves.length;
            game = playMove(game, game.legalMoves[index]);
        }
        if (result(game) === GameResult.WINS) {
            return true;
        }
    }
    return false;
}

it('offers a legal White win for every layout and rule combination in the daily rotation', () => {
    const checked = new Set<string>();
    for (let day = 1; day <= rotationDays; day++) {
        const code = dailyCode(new Date(2026, 0, day));
        const game = dailySession(code);
        const key = [game.mode, game.boardId, game.puzzle].join('/');
        if (checked.has(key)) {
            continue;
        }
        checked.add(key);
        if (game.mode === GameMode.DOMINATION) {
            const targets = game.board.flatMap((column, x) =>
                column.filter(
                    (field, y) =>
                        field !== VOID &&
                        squareValue(game.board, x, y, game.mode) > 0,
                ),
            );
            expect(targets).toHaveLength(4);
        }
        expect({ key, win: hasWinningLine(game) }).toEqual({ key, win: true });
    }
});

it('allows a 3–1 White win against the scheduled Medium computer on December 28', () => {
    const whiteMoves =
        'D6 F4 C5 B6 C7 C3 A3 H4 E6 F2 H2 D3 A8 B4 C1 B8 A1 E2 E7 A6 G5 F5 G3 G1 E3 H8 F8 H7 H5'.split(
            ' ',
        );
    let game = dailySession(affectedDate);
    while (game.turn) {
        if (game.turn === BLACK) {
            const search = searchMoves(
                game.board,
                BLACK,
                game.difficulty,
                Infinity,
                game.legalMoves,
                false,
                game.mode,
            );
            let reply = search.next();
            while (!reply.done) {
                reply = search.next();
            }
            if (!reply.value) {
                throw new Error('Expected a legal computer move');
            }
            game = playMove(game, reply.value);
        } else {
            const label = whiteMoves.shift();
            const move = game.legalMoves.find(
                ({ x, y }) => squareLabel(x, y) === label,
            );
            if (!move) {
                throw new Error('Unexpected White move ' + label);
            }
            game = playMove(game, move);
        }
    }
    expect(whiteMoves).toHaveLength(0);
    expect(game).toMatchObject({ whiteCount: 3, blackCount: 1 });
});
