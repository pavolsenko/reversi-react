import { Platform } from 'react-native';

import { DevicePlatform } from '@/constants/platform';

export const directionProperty =
    Platform.OS === DevicePlatform.WEB ? 'writingDirection' : 'direction';

export const LayoutDirection = { LTR: 'ltr', RTL: 'rtl' } as const;
