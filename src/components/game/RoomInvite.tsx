import { Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { roomInvite } from '@/helpers/room';
import { useAppearance } from '@/theme';

import { gamePickerStyles } from '@/components/game/gamePickerStyles';

interface RoomInviteProps {
    code: string;
    manualCode: string;
}

export function RoomInvite(props: RoomInviteProps) {
    const { colors, t } = useAppearance();

    const styles = gamePickerStyles(colors);

    return (
        <View style={styles.invite}>
            <View
                style={styles.qr}
                accessible
                accessibilityRole="image"
                accessibilityLabel={t.scanRoom}
            >
                <QRCode
                    value={roomInvite(props.code)}
                    size={198}
                    ecl="M"
                />
            </View>
            <Text style={styles.description}>{t.roomCode}</Text>
            <Text
                selectable
                style={styles.code}
            >
                {props.manualCode}
            </Text>
        </View>
    );
}
