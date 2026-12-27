import { Camera, CameraView } from 'expo-camera';
import { useRef, useState } from 'react';
import { Animated, Modal, Text } from 'react-native';

import { ActionButton } from '@/components/navigation/ActionButton';
import { scanInvite } from '@/helpers/room';
import { useDialogAnimation } from '@/hooks/useDialogAnimation';
import { useAppearance } from '@/theme';

import { gamePickerStyles } from '@/components/game/gamePickerStyles';

interface InviteScannerProps {
    onJoin: (code: string) => void;
}

export function InviteScanner(props: InviteScannerProps) {
    const { colors, t } = useAppearance();
    const [visible, setVisible] = useState(false);
    const [failed, setFailed] = useState(false);
    const [requesting, setRequesting] = useState(false);
    const scanning = useRef(false);
    const animation = useDialogAnimation(visible);

    const styles = gamePickerStyles(colors);

    function stop() {
        scanning.current = false;
        setVisible(false);
    }

    function unavailable() {
        stop();
        setFailed(true);
    }

    async function start() {
        setFailed(false);
        setRequesting(true);
        try {
            const permission = await Camera.requestCameraPermissionsAsync();
            if (!permission.granted) {
                unavailable();
                return;
            }
            scanning.current = true;
            setVisible(true);
        } catch {
            unavailable();
        } finally {
            setRequesting(false);
        }
    }

    function scan(result: { data: string }) {
        const code = scanInvite(result.data);
        if (!scanning.current || !code) {
            return;
        }
        stop();
        props.onJoin(code);
    }

    return (
        <>
            <ActionButton
                label={t.scanRoom}
                disabled={requesting}
                onPress={start}
            />
            {failed && (
                <Text
                    accessibilityRole="alert"
                    style={styles.description}
                >
                    {t.noCamera}
                </Text>
            )}
            {visible && (
                <Modal
                    onRequestClose={stop}
                    transparent
                >
                    <Animated.View style={[styles.overlay, animation.overlay]}>
                        <Animated.View
                            style={[styles.scanner, animation.panel]}
                        >
                            <Text style={styles.name}>{t.scanRoom}</Text>
                            <CameraView
                                accessible
                                accessibilityRole="image"
                                accessibilityLabel={t.scanRoom}
                                style={styles.camera}
                                facing="back"
                                barcodeScannerSettings={{
                                    barcodeTypes: ['qr'],
                                }}
                                onBarcodeScanned={scan}
                                onMountError={unavailable}
                            />
                            <ActionButton
                                label={t.back}
                                onPress={stop}
                            />
                        </Animated.View>
                    </Animated.View>
                </Modal>
            )}
        </>
    );
}
