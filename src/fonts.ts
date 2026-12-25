import { Roboto_500Medium } from '@expo-google-fonts/roboto/500Medium';
import { Roboto_700Bold } from '@expo-google-fonts/roboto/700Bold';
import { Roboto_900Black } from '@expo-google-fonts/roboto/900Black';

export const fonts = {
    medium: 'RobotoMedium',
    bold: 'RobotoBold',
    black: 'RobotoBlack',
} as const;

export const fontAssets = {
    [fonts.medium]: Roboto_500Medium,
    [fonts.bold]: Roboto_700Bold,
    [fonts.black]: Roboto_900Black,
};
