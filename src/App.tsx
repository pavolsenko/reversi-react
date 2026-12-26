import { useFonts } from 'expo-font';
import { useLocales } from 'expo-localization';
import { useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Screens } from '@/components/Screens';
import { deviceLanguage } from '@/helpers/preferences';
import { useSavedGame } from '@/hooks/useSavedGame';
import { usePreferences } from '@/hooks/usePreferences';
import { AppearanceContext, dark, light } from '@/theme';
import { translations } from '@/translations';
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
        preferences.language === 'system'
            ? deviceLanguage(locales)
            : preferences.language;

    const mode =
        preferences.theme === 'system'
            ? system === 'dark'
                ? 'dark'
                : 'light'
            : preferences.theme;

    const colors = mode === 'dark' ? dark : light;

    const styles = appStyles(colors);

    return (
        <AppearanceContext.Provider
            value={{ colors, language, t: translations[language] }}
        >
            <SafeAreaProvider>
                <SafeAreaView
                    style={styles.container}
                    edges={['bottom']}
                >
                    <StatusBar style={statusBarStyles[mode]} />
                    <SafeAreaView
                        edges={['top', 'left', 'right']}
                        style={styles.screen}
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
