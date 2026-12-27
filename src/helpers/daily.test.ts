import { BoardName } from '@/constants/game';
import { GameMode } from '@/interfaces/game';
import { dailyCode, dailyDateLabel, dailySession } from '@/helpers/daily';
import { playMove, serializeGame } from '@/helpers/session';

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
