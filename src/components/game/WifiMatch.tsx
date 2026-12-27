import { ScrollView, Text, View } from 'react-native';

import { MenuAction } from '@/constants/navigation';
import { WifiStatus } from '@/constants/wifi';
import { RoomInvite } from '@/components/game/RoomInvite';
import { MenuButton } from '@/components/navigation/MenuButton';
import { ActionButton } from '@/components/navigation/ActionButton';
import { Scoreboard } from '@/components/game/Scoreboard';
import { Grid } from '@/components/grid/Grid';
import { Room } from '@/helpers/room';
import { Preferences } from '@/helpers/preferences';
import { useWifi } from '@/hooks/useWifi';
import { useAppearance } from '@/theme';

import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';
import { gamePickerStyles } from '@/components/game/gamePickerStyles';

interface WifiMatchProps {
    room: Room;
    preferences: Preferences;
    onBack: () => void;
}

export function WifiMatch(props: WifiMatchProps) {
    const { t, colors } = useAppearance();
    const { state, connection, failed, retry } = useWifi(props.room);

    const styles = gamePickerStyles(colors);
    const controls = actionButtonStyles(colors);
    const status = failed
        ? WifiStatus.CONNECTION_ERROR
        : (state?.status ?? WifiStatus.CONNECTING);
    const game = state?.game;
    const digits = state?.digits;
    const playing = status === WifiStatus.CONNECTED && game;
    const canRetry =
        status === WifiStatus.CONNECTION_ERROR ||
        (status === WifiStatus.DISCONNECTED && 'code' in props.room);
    const outcome =
        game && game.whiteCount === game.blackCount
            ? t.draw
            : game && game.whiteCount > game.blackCount
              ? t.whiteWon
              : t.blackWon;
    const turn = game?.turn === state?.player;

    function move(x: number, y: number) {
        if (game) {
            connection.current?.move(x, y, game.history.length);
        }
    }

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.header}>
                <View style={styles.back}>
                    <MenuButton
                        action={MenuAction.BACK}
                        onPress={props.onBack}
                    />
                </View>
                <Text
                    accessibilityRole="header"
                    style={[styles.title, styles.insetTitle]}
                >
                    {t.online2p}
                </Text>
            </View>
            {playing && state && game ? (
                <>
                    <Text style={styles.name}>
                        {t[state.player]} ·{' '}
                        {game.turn
                            ? turn
                                ? t.yourTurn
                                : t.waitingPeer
                            : outcome}
                    </Text>
                    <Scoreboard
                        whiteCount={game.whiteCount}
                        blackCount={game.blackCount}
                    />
                    <Grid
                        board={game.board}
                        moves={turn ? game.legalMoves : []}
                        lastMove={
                            props.preferences.showLastMove
                                ? (game.history.at(-1) ?? null)
                                : null
                        }
                        onMove={move}
                        showMoves={props.preferences.showMoves}
                    />
                    {!game.turn && (
                        <ActionButton
                            primary
                            disabled={state.ready}
                            label={state.ready ? t.waitingPeer : t.rematch}
                            onPress={() => connection.current?.rematch()}
                        />
                    )}
                </>
            ) : (
                <>
                    <Text style={styles.name}>
                        {status !== WifiStatus.CONNECTED && t[status]}
                    </Text>
                    {digits && status === WifiStatus.VERIFY_PAIR ? (
                        <>
                            <Text style={styles.code}>{digits}</Text>
                            <View style={controls.row}>
                                <ActionButton
                                    label={t.no}
                                    onPress={() => connection.current?.reject()}
                                />
                                <ActionButton
                                    primary
                                    label={t.yes}
                                    onPress={() =>
                                        connection.current?.confirm(digits)
                                    }
                                />
                            </View>
                        </>
                    ) : (
                        <>
                            {state &&
                                'board' in props.room &&
                                (status === WifiStatus.WAITING_PEER ||
                                    status === WifiStatus.DISCONNECTED) && (
                                    <RoomInvite
                                        code={state.code}
                                        manualCode={state.manualCode}
                                    />
                                )}
                            <Text style={styles.description}>{t.wifiHelp}</Text>
                        </>
                    )}
                    {canRetry && (
                        <View style={controls.row}>
                            <ActionButton
                                primary
                                label={
                                    'code' in props.room
                                        ? t.joinRoom
                                        : t.hostRoom
                                }
                                onPress={retry}
                            />
                        </View>
                    )}
                </>
            )}
        </ScrollView>
    );
}
