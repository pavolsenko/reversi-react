import { ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { MenuAction } from '@/constants/navigation';
import { WifiStatus } from '@/constants/wifi';
import { RoomInvite } from '@/components/game/RoomInvite';
import { MenuButton } from '@/components/navigation/MenuButton';
import { ActionButton } from '@/components/navigation/ActionButton';
import { GameBoard } from '@/components/game/GameBoard';
import { Grid } from '@/components/grid/Grid';
import { Room } from '@/helpers/room';
import { Preferences } from '@/helpers/preferences';
import { useWifi } from '@/hooks/useWifi';
import { useAppearance } from '@/theme';

import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';
import { gamePickerStyles } from '@/components/game/gamePickerStyles';
import { compactHeight, gameStyles } from '@/components/game/gameStyles';

interface WifiMatchProps {
    room: Room;
    preferences: Preferences;
    onBack: () => void;
}

export function WifiMatch(props: WifiMatchProps) {
    const { t, colors } = useAppearance();
    const { state, connection, failed, retry } = useWifi(props.room);
    const { width, height } = useWindowDimensions();

    const styles = gamePickerStyles(colors);
    const controls = actionButtonStyles(colors);
    const status = failed
        ? WifiStatus.CONNECTION_ERROR
        : (state?.status ?? WifiStatus.CONNECTING);
    const game = state?.game;
    const digits = state?.digits;
    const playing = status === WifiStatus.CONNECTED && game;
    const compact =
        Boolean(playing) && height < compactHeight && width > height;
    const layout = gameStyles(colors);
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

    const header = (
        <View style={styles.header}>
            <View style={!compact && styles.back}>
                <MenuButton
                    action={MenuAction.BACK}
                    onPress={props.onBack}
                />
            </View>
            {!compact && (
                <Text
                    accessibilityRole="header"
                    style={[styles.title, styles.insetTitle]}
                >
                    {t.online2p}
                </Text>
            )}
        </View>
    );

    if (playing && state && game) {
        const move = (x: number, y: number) => {
            connection.current?.move(x, y, game.history.length);
        };

        return (
            <View
                style={compact ? layout.landscape : [styles.page, styles.match]}
            >
                <View style={compact && layout.controls}>
                    {header}
                    <Text style={styles.name}>
                        {t[state.player]} ·{' '}
                        {game.turn
                            ? turn
                                ? t.yourTurn
                                : t.waitingPeer
                            : outcome}
                    </Text>
                </View>
                <GameBoard
                    board={game.board}
                    whiteCount={game.whiteCount}
                    blackCount={game.blackCount}
                >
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
                </GameBoard>
                {(compact || !game.turn) && (
                    <View style={compact && layout.controls}>
                        {!game.turn && (
                            <ActionButton
                                primary
                                disabled={state.ready}
                                label={state.ready ? t.waitingPeer : t.rematch}
                                onPress={() => connection.current?.rematch()}
                            />
                        )}
                    </View>
                )}
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.page}>
            {header}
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
                            onPress={() => connection.current?.confirm(digits)}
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
                        label={'code' in props.room ? t.joinRoom : t.hostRoom}
                        onPress={retry}
                    />
                </View>
            )}
        </ScrollView>
    );
}
