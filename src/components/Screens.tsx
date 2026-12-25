import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';

import { Home } from '@/components/home/Home';
import { Profile } from '@/components/profile/Profile';
import { Settings } from '@/components/settings/Settings';
import { BottomMenu, Tab } from '@/components/navigation/BottomMenu';
import { Game } from '@/components/game/Game';
import { useGame } from '@/hooks/useGame';
import { useSaveGame } from '@/hooks/useSavedGame';
import { Preferences } from '@/helpers/preferences';
import { Session } from '@/helpers/session';

import { screenStyles } from '@/appStyles';

interface ScreensProps {
    initial: Session;
    preferences: Preferences;
    update: (change: Partial<Preferences>) => void;
}

export function Screens(props: ScreensProps) {
    const [tab, setTab] = useState<Tab>('home');
    const [playing, setPlaying] = useState(false);
    const game = useGame(props.preferences.difficulty, playing, props.initial);

    useSaveGame(game.session);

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

    const started = game.history.length > 0;

    function play() {
        if (!started || game.isGameOver) game.resetGame();

        setPlaying(true);
    }

    if (playing)
        return (
            <Game
                showMoves={props.preferences.showMoves}
                showLastMove={props.preferences.showLastMove}
                game={game}
                onHome={() => setPlaying(false)}
            />
        );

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
                        preferences={props.preferences}
                        update={props.update}
                    />
                )}
                {tab === 'profile' && <Profile stats={game.stats} />}
            </View>
            <BottomMenu
                tab={tab}
                onChange={setTab}
            />
        </>
    );
}
