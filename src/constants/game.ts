import { Move } from '@/interfaces/game';

export const BOARD_SIZE = 8;

export const SEARCH = { budget: 200, depth: 8, slice: 8, delay: 150 };

export const WEIGHTS = {
    win: 10000,
    corner: 500,
    x: 150,
    c: 60,
    lateFactor: 0.4,
    mobility: 2,
    earlyMobility: 4,
    middleMobility: 3,
    lateParity: 4,
    middleParity: 1.5,
    late: 16,
    middle: 32,
    edgeThreshold: 20,
};

export const DIRECTIONS: number[][] = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
];

export const CORNERS: Move[] = [
    { x: 0, y: 0 },
    { x: 0, y: 7 },
    { x: 7, y: 0 },
    { x: 7, y: 7 },
];

export const BOARD_WEIGHTS: number[][] = [
    [100, -20, 10, 5, 5, 10, -20, 100],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [10, -2, 5, 1, 1, 5, -2, 10],
    [5, -2, 1, 0, 0, 1, -2, 5],
    [5, -2, 1, 0, 0, 1, -2, 5],
    [10, -2, 5, 1, 1, 5, -2, 10],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [100, -20, 10, 5, 5, 10, -20, 100],
];

export const X_SQUARES: Move[] = [
    { x: 1, y: 1 },
    { x: 1, y: 6 },
    { x: 6, y: 1 },
    { x: 6, y: 6 },
];

export const C_SQUARES: Move[] = [
    { x: 0, y: 1 },
    { x: 0, y: 6 },
    { x: 1, y: 0 },
    { x: 1, y: 7 },
    { x: 6, y: 0 },
    { x: 6, y: 7 },
    { x: 7, y: 1 },
    { x: 7, y: 6 },
];
