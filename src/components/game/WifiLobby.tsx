import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { ActionButton } from '@/components/navigation/ActionButton';
import { useBoards } from '@/hooks/useBoards';
import { Room, roomAddress } from '@/helpers/room';
import { supportsWifi } from '@/hooks/useWifi';
import { useAppearance } from '@/theme';

import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';
import { gamePickerStyles } from '@/components/game/gamePickerStyles';

interface WifiLobbyProps {
    onRoom: (room: Room) => void;
}

export function WifiLobby(props: WifiLobbyProps) {
    const { colors, t } = useAppearance();
    const [input, setInput] = useState('');
    const { saved: boards, error } = useBoards(supportsWifi);

    const styles = gamePickerStyles(colors);
    const controls = actionButtonStyles(colors);
    const code = input.trim();

    if (!supportsWifi)
        return <Text style={styles.description}>{t.nativeOnly}</Text>;

    return (
        <>
            <Text style={styles.description}>{t.wifiHelp}</Text>
            <View style={controls.row}>
                <TextInput
                    value={input}
                    onChangeText={setInput}
                    accessibilityLabel={t.roomCode}
                    placeholder={t.roomCode}
                    placeholderTextColor={colors.muted}
                    maxLength={40}
                    autoComplete="off"
                    spellCheck={false}
                    autoCorrect={false}
                    autoCapitalize="none"
                    style={[controls.input, styles.codeInput]}
                />
                <ActionButton
                    primary
                    label={t.joinRoom}
                    disabled={!roomAddress(code)}
                    onPress={() => props.onRoom({ code })}
                />
            </View>
            <Text style={styles.name}>{t.hostRoom}</Text>
            {error && <Text style={styles.description}>{t.storageError}</Text>}
            {boards && boards.size > 0 && (
                <View style={controls.row}>
                    {Array.from(boards, ([name, board]) => (
                        <ActionButton
                            key={name}
                            label={name}
                            onPress={() => props.onRoom({ board })}
                        />
                    ))}
                </View>
            )}
        </>
    );
}
