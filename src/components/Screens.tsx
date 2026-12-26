import { useEffect, useState, useRef } from 'react';
import { BackHandler, View } from 'react-native';

import { DailyGame } from '@/components/daily/DailyGame';
import { dailySession } from '@/helpers/daily';
import { useDaily } from '@/hooks/useDaily';
import { GamePicker } from '@/components/game/GamePicker';
import { BoardFilter } from '@/helpers/collection';
import { Mode } from '@/interfaces/game';
import { BoardId } from '@/constants/boards';
import { DailyChallenges } from '@/components/daily/DailyChallenges';
import { Home } from '@/components/home/Home';
import { Profile } from '@/components/profile/Profile';
import { Settings } from '@/components/settings/Settings';
import { BottomMenu, Tab } from '@/components/navigation/BottomMenu';
import { Game } from '@/components/game/Game';
import { useGame } from '@/hooks/useGame';
import { useSaveGame } from '@/hooks/useSavedGame';
import { Preferences } from '@/helpers/preferences';
import { Session, canResume } from '@/helpers/session';

import { screenStyles } from '@/appStyles';

interface ScreensProps {
    initial: Session;
    preferences: Preferences;
    update: (change: Partial<Preferences>) => void;
}

export function Screens(props: ScreensProps) {
    const [tab, setTab] = useState<Tab | 'choose' | 'boards'>('home');
    const [playing, setPlaying] = useState(false);
    const [local, setLocal] = useState(props.initial.local);
    const [filter, setFilter] = useState<BoardFilter>('all');
    const [challenge, setChallenge] = useState<{
        code: string;
        initial: Session;
    } | null>(null);
    const [month, setMonth] = useState<Date>(() => new Date());
    const daily = useDaily();
    const scroll = useRef(0);
    const game = useGame(props.preferences.difficulty, playing, props.initial);

    useSaveGame(game.session);

    useEffect(() => {
        if (!challenge && !playing && tab === 'home') return;

        const subscription = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                if (challenge) setChallenge(null);
                else if (playing) setPlaying(false);
                else setTab(tab === 'boards' ? 'choose' : 'home');

                return true;
            },
        );

        return () => subscription.remove();
    }, [playing, tab, challenge]);

    function play(id?: BoardId, mode?: Mode, puzzle?: number) {
        if (id) game.resetGame(id, mode, puzzle, local);
        setPlaying(true);
    }

    function openDaily(code: string) {
        setChallenge({
            code,
            initial: dailySession(code, daily.progress?.[code]?.saved),
        });
    }

    function changeFilter(value: BoardFilter) {
        scroll.current = 0;
        setFilter(value);
    }

    function toggleFavorite(id: BoardId) {
        if (filter === 'favorites' && game.collection.favorites.length === 1)
            changeFilter('all');

        game.toggleFavorite(id);
    }

    const boardScroll = {
        read: () => scroll.current,
        write: (offset: number) => {
            scroll.current = offset;
        },
    };
    const playToday = daily.progress ? () => openDaily(daily.code) : undefined;

    if (challenge)
        return (
            <DailyGame
                code={challenge.code}
                initial={challenge.initial}
                save={daily.save}
                onBack={() => setChallenge(null)}
                showMoves={props.preferences.showMoves}
                showLastMove={props.preferences.showLastMove}
            />
        );

    const saved = canResume(game.session) ? game.session : null;

    if (playing)
        return (
            <Game
                showMoves={props.preferences.showMoves}
                showLastMove={props.preferences.showLastMove}
                game={game}
                onChoose={() => {
                    setPlaying(false);
                    setTab('choose');
                }}
                onBack={() => setPlaying(false)}
            />
        );

    return (
        <>
            <View style={screenStyles.content}>
                {(tab === 'choose' || tab === 'boards') && (
                    <GamePicker
                        local={local}
                        onLocal={setLocal}
                        collection={game.collection}
                        onFavorite={toggleFavorite}
                        filter={filter}
                        scroll={boardScroll}
                        onFilter={changeFilter}
                        browsing={tab === 'boards'}
                        onBrowse={() => setTab('boards')}
                        onBack={() => setTab('choose')}
                        saved={saved}
                        onPlay={play}
                    />
                )}
                {tab === 'home' && (
                    <Home
                        saved={saved}
                        onPlay={() => (saved ? play() : setTab('choose'))}
                        code={daily.code}
                        finished={!!daily.progress?.[daily.code]?.finished}
                        onDaily={playToday}
                    />
                )}
                {tab === 'dailyChallenges' && (
                    <DailyChallenges
                        month={month}
                        onMonth={setMonth}
                        today={daily.code}
                        progress={daily.progress}
                        onPlay={openDaily}
                    />
                )}
                {tab === 'settings' && (
                    <Settings
                        preferences={props.preferences}
                        update={props.update}
                    />
                )}
                {tab === 'profile' && (
                    <Profile
                        stats={game.stats}
                        records={game.collection.records}
                    />
                )}
            </View>
            <BottomMenu
                tab={tab === 'choose' || tab === 'boards' ? null : tab}
                onPlay={() => setTab('choose')}
                onChange={(next) => {
                    if (next === 'dailyChallenges') setMonth(new Date());
                    setTab(next);
                }}
            />
        </>
    );
}
