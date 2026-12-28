import { boardLayout } from '@/components/game/boardLayout';
import { boardIds } from '@/constants/boards';
import { getStartGame } from '@/helpers/board';

const scoreSpace = 44;

const viewports = [
    {
        height: 852,
        inset: 59,
        scale: 3,
        space: { width: 361, height: 546, y: 72 },
    },
    {
        height: 393,
        inset: 0,
        scale: 3,
        space: { width: 347, height: 356, y: 8 },
    },
    {
        height: 667,
        inset: 20,
        scale: 2,
        space: { width: 343, height: 435, y: 72 },
    },
];

it.each(boardIds)(
    'centers %s on rotation with whole physical pixels per cell',
    (id) => {
        const board = getStartGame(id);

        for (const { height, inset, scale, space } of viewports) {
            const center = height / 2 - inset;
            const { top, width } = boardLayout(
                board,
                space,
                center,
                scoreSpace,
                scale,
            );
            const cellPixels = (width * scale) / board.length;
            const boardHeight = (cellPixels * board[0].length) / scale;
            const midpoint = space.y + top + scoreSpace + boardHeight / 2;

            expect(cellPixels).toBeGreaterThan(0);
            expect(cellPixels).toBeCloseTo(Math.round(cellPixels));
            expect(Math.abs(midpoint - center) * scale).toBeLessThanOrEqual(
                0.500001,
            );
            expect(width).toBeLessThanOrEqual(space.width);
            expect(top).toBeGreaterThanOrEqual(0);
            expect(top + scoreSpace + boardHeight).toBeLessThanOrEqual(
                space.height,
            );
        }
    },
);
