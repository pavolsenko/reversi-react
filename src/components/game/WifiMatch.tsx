import { ScrollView, Text, View } from 'react-native';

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
    const status = failed ? 'connectionError' : (state?.status ?? 'connecting');
    const game = state?.game;
    const playing = status === 'connected' && game;
    const canRetry =
        status === 'connectionError' ||
        (status === 'disconnected' && 'code' in props.room);
    const outcome =
        game && game.whiteCount === game.blackCount
            ? t.draw
            : game && game.whiteCount > game.blackCount
              ? t.whiteWon
              : t.blackWon;
    const turn = game?.turn === state?.player;

    function move(x: number, y: number) {
        if (game) connection.current?.move(x, y, game.history.length);
    }

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.header}>
                <View style={styles.back}>
                    <MenuButton
                        action="back"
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
                        {status !== 'connected' && t[status]}
                    </Text>
                    {state &&
                        'board' in props.room &&
                        status !== 'connectionError' && (
                            <>
                                <Text style={styles.description}>
                                    {t.roomCode}
                                </Text>
                                <Text
                                    selectable
                                    style={styles.code}
                                >
                                    {state.code}
                                </Text>
                            </>
                        )}
                    <Text style={styles.description}>{t.wifiHelp}</Text>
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
