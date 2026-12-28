import type { Board } from '@/interfaces/game';

interface BoardSpace {
    width: number;
    height: number;
    y: number;
}

export function boardLayout(
    board: Board,
    space: BoardSpace,
    screenCenter: number,
    scoreSpace: number,
    scale: number,
) {
    const columns = board.length;
    const rows = board[0].length;
    const center = screenCenter - space.y;
    const halfHeight = Math.max(
        0,
        Math.min(center - scoreSpace, space.height - center),
    );
    const cellPixels = Math.floor(
        Math.min(space.width / columns, (2 * halfHeight) / rows) * scale,
    );
    const width = (cellPixels * columns) / scale;
    const top =
        Math.round((center - scoreSpace) * scale - (cellPixels * rows) / 2) /
        scale;

    return { width, top };
}
