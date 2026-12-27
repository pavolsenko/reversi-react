import { useEffect, useState, useRef } from 'react';
import { BackHandler, View } from 'react-native';

import { AppEvent } from '@/constants/platform';
import { OpponentType, BoardFilterType } from '@/constants/game';
import { Screen, ScreenValue } from '@/constants/navigation';
import { DailyGame } from '@/components/daily/DailyGame';
import { dailySession } from '@/helpers/daily';
import { useDaily } from '@/hooks/useDaily';
import { WifiMatch } from '@/components/game/WifiMatch';
import { Room } from '@/helpers/room';
import { GamePicker, Opponent } from '@/components/game/GamePicker';
import { BoardFilter } from '@/helpers/collection';
import { Mode } from '@/interfaces/game';
import { BoardId } from '@/constants/boards';
import { DailyChallenges } from '@/components/daily/DailyChallenges';
import { Home } from '@/components/home/Home';
import { BoardEditor } from '@/components/editor/BoardEditor';
import { Tutorial } from '@/components/home/Tutorial';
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
    const [tab, setTab] = useState<Exclude<ScreenValue, typeof Screen.PLAY>>(
        Screen.HOME,
    );
    const [playing, setPlaying] = useState(false);
    const [opponent, setOpponent] = useState<Opponent>(
        props.initial.local ? OpponentType.LOCAL_2P : OpponentType.COMPUTER,
    );
    const [room, setRoom] = useState<Room | null>(null);
    const [filter, setFilter] = useState<BoardFilter>(BoardFilterType.ALL);
    const [challenge, setChallenge] = useState<{
        code: string;
        initial: Session;
    } | null>(null);
    const [month, setMonth] = useState<Date>(() => new Date());
    const daily = useDaily();
    const [selectedDaily, setSelectedDaily] = useState<string | null>(
        daily.code,
    );
    const scroll = useRef(0);
    const game = useGame(props.preferences.difficulty, playing, props.initial);

    useSaveGame(game.session);

    useEffect(() => {
        if (!challenge && !playing && tab === Screen.HOME) {
            return;
        }

        const subscription = BackHandler.addEventListener(
            AppEvent.HARDWARE_BACK_PRESS,
            () => {
                if (room) {
                    setRoom(null);
                } else if (challenge) {
                    setChallenge(null);
                } else if (playing) {
                    setPlaying(false);
                } else {
                    setTab(tab === Screen.BOARDS ? Screen.CHOOSE : Screen.HOME);
                }

                return true;
            },
        );

        return () => subscription.remove();
    }, [playing, tab, challenge, room]);

    function play(id?: BoardId, mode?: Mode, puzzle?: number) {
        if (id) {
            game.resetGame(
                id,
                mode,
                puzzle,
                opponent === OpponentType.LOCAL_2P,
            );
        }
        setPlaying(true);
    }

    function openDaily(code: string) {
        setChallenge({
            code,
            initial: dailySession(code, daily.progress?.[code]?.saved),
        });
    }

    function playSelectedDaily() {
        if (daily.progress && selectedDaily && selectedDaily <= daily.code) {
            openDaily(selectedDaily);
        } else {
            setTab(Screen.CHOOSE);
        }
    }

    function changeMonth(date: Date) {
        setMonth(date);
        setSelectedDaily(null);
    }

    function playCalendarDay(code: string) {
        setSelectedDaily(code);
        openDaily(code);
    }

    function changeFilter(value: BoardFilter) {
        scroll.current = 0;
        setFilter(value);
    }

    function toggleFavorite(id: BoardId) {
        if (
            filter === BoardFilterType.FAVORITES &&
            game.collection.favorites.length === 1
        ) {
            changeFilter(BoardFilterType.ALL);
        }

        game.toggleFavorite(id);
    }

    const boardScroll = {
        read: () => scroll.current,
        write: (offset: number) => {
            scroll.current = offset;
        },
    };
    const finishedToday = daily.progress?.[daily.code]?.finished ?? false;

    function changeTab(next: Tab) {
        if (next === Screen.DAILY_CHALLENGES) {
            setMonth(new Date());
            setSelectedDaily(daily.code);
        }

        setTab(next);
    }

    function openToday() {
        if (finishedToday) {
            changeTab(Screen.DAILY_CHALLENGES);
        } else {
            openDaily(daily.code);
        }
    }

    if (room) {
        return (
            <WifiMatch
                room={room}
                onBack={() => setRoom(null)}
                preferences={props.preferences}
            />
        );
    }

    if (tab === Screen.TUTORIAL) {
        return <Tutorial onExit={() => setTab(Screen.HOME)} />;
    }

    if (tab === Screen.EDITOR) {
        return (
            <BoardEditor
                preferences={props.preferences}
                onExit={() => setTab(Screen.HOME)}
            />
        );
    }

    if (challenge) {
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
    }

    const saved = canResume(game.session) ? game.session : null;

    if (playing) {
        return (
            <Game
                showMoves={props.preferences.showMoves}
                showLastMove={props.preferences.showLastMove}
                game={game}
                onChoose={() => {
                    setPlaying(false);
                    setTab(Screen.CHOOSE);
                }}
                onBack={() => setPlaying(false)}
            />
        );
    }

    return (
        <>
            <View style={screenStyles.content}>
                {(tab === Screen.CHOOSE || tab === Screen.BOARDS) && (
                    <GamePicker
                        opponent={opponent}
                        onOpponent={setOpponent}
                        onRoom={setRoom}
                        collection={game.collection}
                        onFavorite={toggleFavorite}
                        filter={filter}
                        scroll={boardScroll}
                        onFilter={changeFilter}
                        browsing={tab === Screen.BOARDS}
                        onBrowse={() => setTab(Screen.BOARDS)}
                        onBack={() => setTab(Screen.CHOOSE)}
                        saved={saved}
                        onPlay={play}
                    />
                )}
                {tab === Screen.HOME && (
                    <Home
                        onEditor={() => setTab(Screen.EDITOR)}
                        onTutorial={() => setTab(Screen.TUTORIAL)}
                        saved={saved}
                        onPlay={() => (saved ? play() : setTab(Screen.CHOOSE))}
                        code={daily.code}
                        finished={finishedToday}
                        onDaily={daily.progress ? openToday : undefined}
                    />
                )}
                {tab === Screen.DAILY_CHALLENGES && (
                    <DailyChallenges
                        month={month}
                        onMonth={changeMonth}
                        today={daily.code}
                        progress={daily.progress}
                        onPlay={playCalendarDay}
                    />
                )}
                {tab === Screen.SETTINGS && (
                    <Settings
                        preferences={props.preferences}
                        update={props.update}
                    />
                )}
                {tab === Screen.PROFILE && (
                    <Profile
                        stats={game.stats}
                        collection={game.collection}
                    />
                )}
            </View>
            <BottomMenu
                tab={
                    tab === Screen.CHOOSE || tab === Screen.BOARDS ? null : tab
                }
                onPlay={() =>
                    tab === Screen.DAILY_CHALLENGES
                        ? playSelectedDaily()
                        : setTab(Screen.CHOOSE)
                }
                onChange={changeTab}
            />
        </>
    );
}
