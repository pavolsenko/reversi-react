import { useFonts } from 'expo-font';
import { useLocales } from 'expo-localization';
import { useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ThemeMode } from '@/constants/appearance';
import { Screens } from '@/components/Screens';
import { deviceLanguage } from '@/helpers/preferences';
import { useSavedGame } from '@/hooks/useSavedGame';
import { usePreferences } from '@/hooks/usePreferences';
import { AppearanceContext, themes } from '@/theme';
import { isRTL, translations } from '@/translations';
import { fontAssets } from '@/fonts';

import { appStyles, statusBarStyles } from '@/appStyles';

export default function App() {
    const { preferences, update } = usePreferences();
    const [loaded, fontError] = useFonts(fontAssets);
    const system = useColorScheme();
    const initial = useSavedGame();
    const locales = useLocales();

    if (!initial || !preferences || (!loaded && !fontError)) {
        return null;
    }

    const language =
        preferences.language === ThemeMode.SYSTEM
            ? deviceLanguage(locales)
            : preferences.language;

    const mode =
        preferences.theme === ThemeMode.SYSTEM
            ? system === ThemeMode.DARK
                ? ThemeMode.DARK
                : ThemeMode.LIGHT
            : preferences.theme;

    const colors = themes[preferences.colorTheme][mode];

    const styles = appStyles(colors);

    return (
        <AppearanceContext.Provider
            value={{
                mode,
                material: preferences.material,
                discs: preferences.discs,
                reducedMotion: preferences.reducedMotion,
                colors,
                language,
                t: translations[language],
            }}
        >
            <SafeAreaProvider>
                <SafeAreaView
                    style={styles.container}
                    edges={['bottom']}
                >
                    <StatusBar style={statusBarStyles[mode]} />
                    <SafeAreaView
                        edges={['top', 'left', 'right']}
                        style={[styles.screen, isRTL(language) && styles.rtl]}
                    >
                        <Screens
                            initial={initial}
                            preferences={preferences}
                            update={update}
                        />
                    </SafeAreaView>
                </SafeAreaView>
            </SafeAreaProvider>
        </AppearanceContext.Provider>
    );
}
