import {useFonts} from 'expo-font';
import {fontAssets} from './fonts';
import { useEffect, useState } from 'react';
import { BackHandler, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Home } from './components/Home';
import { Profile } from './components/Profile';
import { Settings } from './components/Settings';
import { BottomMenu, Tab } from './components/BottomMenu';
import { Game } from './components/Game';
import { usePreferences, Preferences } from './hooks/usePreferences';
import { useGame } from './hooks/useGame';
import { AppearanceContext, dark, light } from './theme';
import { translations } from './translations';
import { screenStyles, appStyles, statusBarStyles } from './appStyles';

export default function App() {
    const { preferences, update } = usePreferences();
    const [loaded,fontError]=useFonts(fontAssets);
const system = useColorScheme();
    if (!preferences || (!loaded && !fontError)) return null;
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
            value={{ colors, t: translations[preferences.language] }}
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
                            preferences={preferences}
                            update={update}
                        />
                    </SafeAreaView>
                </SafeAreaView>
            </SafeAreaProvider>
        </AppearanceContext.Provider>
    );
}
function Screens({
    preferences,
    update,
}: {
    preferences: Preferences;
    update: (change: Partial<Preferences>) => void;
}) {
    const [tab, setTab] = useState<Tab>('home');
    const [playing, setPlaying] = useState(false);
    const game = useGame(preferences.difficulty);
    const started = game.blackCount + game.whiteCount > 4;
    useEffect(() => {
        if (!playing && tab === 'home') return;
        const subscription = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                setPlaying(false);
                setTab('home');
                return true;
            },
        );
        return () => subscription.remove();
    }, [playing, tab]);
    if (playing)
        return (
            <Game
                showMoves={preferences.showMoves}
                game={game}
                onHome={() => setPlaying(false)}
            />
        );
    function play() {
        if (!started || game.isGameOver) game.resetGame();
        setPlaying(true);
    }
    return (
        <>
            <View style={screenStyles.content}>
                {tab === 'home' && (
                    <Home
                        resume={started && !game.isGameOver}
                        onPlay={play}
                    />
                )}
                {tab === 'settings' && (
                    <Settings
                        preferences={preferences}
                        update={update}
                    />
                )}
                {tab === 'profile' && <Profile />}
            </View>
            <BottomMenu
                tab={tab}
                onChange={setTab}
            />
        </>
    );
}
