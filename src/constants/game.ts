export const LEGACY_MULTIPLAYER_MODE = 'multiplayer';

export const GameResult = {
    WINS: 'wins',
    LOSSES: 'losses',
    DRAWS: 'draws',
} as const;

export type GameResultValue = (typeof GameResult)[keyof typeof GameResult];

export const BoardName = {
    CLASSIC: 'classic',
    MINI: 'mini',
} as const;

export const OpponentType = {
    COMPUTER: 'computer',
    LOCAL_2P: 'local2p',
    ONLINE_2P: 'online2p',
} as const;

export const BoardFilterType = {
    FAVORITES: 'favorites',
    RECENT: 'recent',
    ALL: 'all',
} as const;

export type BoardFilterTypeValue =
    (typeof BoardFilterType)[keyof typeof BoardFilterType];

export const Symmetry = {
    HORIZONTAL: 'horizontal',
    VERTICAL: 'vertical',
    ROTATION: 'rotation',
    OFF: 'off',
} as const;

export const SEARCH = { budget: 200, depth: 8, slice: 8, delay: 150 };

export const BLITZ = {
    durationMs: 60000,
    delayDivisor: 10,
    budgetDivisor: 5,
} as const;

export const BOARD_SIZE = { min: 4, max: 16, standard: 8 } as const;

export const BOARD_ENCODING = { dimensionCount: 2, cellsPerSymbol: 3 } as const;

export const MAX_BOARD_CODE_LENGTH =
    BOARD_ENCODING.dimensionCount +
    Math.ceil(BOARD_SIZE.max ** 2 / BOARD_ENCODING.cellsPerSymbol);

export const SCORING = {
    dominationInset: 2,
    territoryCorner: 5,
    territoryEdge: 2,
    decayInterval: 4,
} as const;

export const WEIGHTS = {
    win: 10000,
    edge: 10,
    domination: 1000,
    territory: 10,
    scoreLimit: 8000,
    lateThreshold: 0.25,
    middleThreshold: 0.5,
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
