export const DevicePlatform = {
    IOS: 'ios',
    ANDROID: 'android',
    WEB: 'web',
} as const;

export const AppStatus = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    BACKGROUND: 'background',
} as const;

export const AppEvent = {
    CHANGE: 'change',
    HARDWARE_BACK_PRESS: 'hardwareBackPress',
} as const;

export const MS_PER_SECOND = 1000;

export const SECONDS_PER_MINUTE = 60;

export const MS_PER_DAY = 86400000;

export const DAYS_PER_WEEK = 7;
