export type Board = Field[][];

export const EMPTY = 'empty';

export const WHITE = 'white';

export const BLACK = 'black';

export const VOID = 'void';

export type Field = typeof VOID | typeof EMPTY | typeof BLACK | typeof WHITE;

export type Player = typeof BLACK | typeof WHITE;

export interface Move {
    x: number;
    y: number;
}

export enum Difficulty {
    EASY,
    MEDIUM,
    HARD,
}

export const difficultyLevels: readonly Difficulty[] = [
    Difficulty.EASY,
    Difficulty.MEDIUM,
    Difficulty.HARD,
];

export const GameMode = {
    STANDARD: 'standard',
    REVERSE: 'reverse',
    BLITZ: 'blitz',
    PUZZLE: 'puzzle',
    ENDURANCE: 'endurance',
    TERRITORY: 'territory',
    DOMINATION: 'domination',
    DECAY: 'decay',
} as const;

export const modes = Object.values(GameMode);

export type Mode = (typeof modes)[number];
