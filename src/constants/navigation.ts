export const Screen = {
    HOME: 'home',
    DAILY_CHALLENGES: 'dailyChallenges',
    PLAY: 'play',
    PROFILE: 'profile',
    SETTINGS: 'settings',
    CHOOSE: 'choose',
    BOARDS: 'boards',
    TUTORIAL: 'tutorial',
    EDITOR: 'editor',
} as const;

export type ScreenValue = (typeof Screen)[keyof typeof Screen];

export const DialogMode = {
    RESTART: 'restart',
    RESULT: 'result',
    REPLACE: 'replace',
    DISMISSED: 'dismissed',
} as const;

export type DialogModeValue = (typeof DialogMode)[keyof typeof DialogMode];

export const MenuAction = {
    BACK: 'back',
    UNDO: 'undo',
    NEW_GAME: 'newGame',
} as const;

export const SettingsPanel = {
    LANGUAGE: 'language',
    COLOR: 'color',
} as const;

export type SettingsPanelValue =
    (typeof SettingsPanel)[keyof typeof SettingsPanel];

export const FinishType = {
    MATERIAL: 'material',
    DISCS: 'discs',
} as const;

export type FinishTypeValue = (typeof FinishType)[keyof typeof FinishType];

export const ArrowDirection = {
    LEFT: 'left',
    RIGHT: 'right',
} as const;

export type ArrowDirectionValue =
    (typeof ArrowDirection)[keyof typeof ArrowDirection];
