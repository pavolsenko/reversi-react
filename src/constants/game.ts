export const SEARCH = { budget: 200, depth: 8, slice: 8, delay: 150 };

export const WEIGHTS = {
    win: 10000,
    corner: 500,
    x: 150,
    c: 60,
    frontier: 4,
    mobility: 2,
    earlyMobility: 4,
    middleMobility: 3,
    lateParity: 4,
    middleParity: 1.5,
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
