import type { Preferences } from '@/helpers/preferences';

function board(
    backgroundColor: string,
    borderColor: string,
    grain = '',
    pale = false,
) {
    return { cell: { backgroundColor, borderColor }, grain, pale };
}

export const boards = {
    green: board('#218362', '#104735'),
    walnut: board(
        '#905537',
        '#502d22',
        'M0 12Q30 18 55 12T100 12M0 20C40 29 60 8 100 20M0 50Q28 39 48 50T100 50M0 58C49 40 56 74 100 58M0 85Q50 76 100 85',
    ),
    marble: board(
        '#e2e4df',
        '#989eaa',
        'M0 77L23 63 42 61 54 44 76 36 100 12M42 61L47 77 63 100M0 83L34 68 42 61',
        true,
    ),
    slate: board('#475365', '#222b3c', 'M0 18L100 10M0 52L80 47M20 78L100 71'),
    frost: board(
        '#b4dce6',
        '#709ba8',
        'M0 80L80 0M0 88L88 0M38 100L100 38',
        true,
    ),
    bamboo: board(
        '#d7b573',
        '#997744',
        'M12 0V100M18 0V100M44 0V100M70 0V100M74 0V100M92 0V100M0 68H44M44 24H100',
        true,
    ),
    metal: board(
        '#aebac5',
        '#667687',
        Array.from({ length: 20 }, (_, i) => 'M0 ' + i * 5 + 'H100').join(''),
        true,
    ),
    neon: board('#231948', '#9669ff', 'M4 4H96V96H4Z'),
    pastel: board('#e9bed3', '#ae819d', '', true),
} satisfies Record<Preferences['material'], ReturnType<typeof board>>;

function pair(
    light: string,
    lightEdge: string,
    dark: string,
    darkEdge: string,
    borderWidth = 1,
) {
    return {
        white: { backgroundColor: light, borderColor: lightEdge, borderWidth },
        black: { backgroundColor: dark, borderColor: darkEdge, borderWidth },
    };
}

export const pieces = {
    classic: pair('#fffdf3', '#bfbeb1', '#192522', '#526962'),
    obsidian: pair('#ffebc5', '#c5975e', '#161323', '#766689', 2),
    gold: pair('#ffdb69', '#b47a17', '#485367', '#c6d1de', 3),
    fire: pair('#d5faff', '#65c9f7', '#992414', '#ff783e', 2),
    ceramic: pair('#fffafa', '#8094be', '#14376c', '#90abc8', 2),
    glass: pair('#ffffffce', '#ffffff', '#091527ce', '#889cae', 2),
} satisfies Record<Preferences['discs'], ReturnType<typeof pair>>;
