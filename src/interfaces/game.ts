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

export const modes = [
    'standard',
    'reverse',
    'blitz',
    'puzzle',
    'endurance',
    'territory',
    'domination',
    'decay',
] as const;

export type Mode = (typeof modes)[number];
