import { View } from 'react-native';

import { MenuAction } from '@/constants/navigation';
import { MenuButton } from '@/components/navigation/MenuButton';
import { useAppearance } from '@/theme';

import { gameStyles } from '@/components/game/gameStyles';

interface GameMenuProps {
    onBack: () => void;
    onRestart: () => void;
    onUndo: () => void;
    canUndo: boolean;
    resetDisabled: boolean;
    compact: boolean;
}

export function GameMenu(props: GameMenuProps) {
    const { colors } = useAppearance();

    const styles = gameStyles(colors);

    return (
        <View style={[styles.menu, props.compact && styles.compactMenu]}>
            <MenuButton
                action={MenuAction.BACK}
                onPress={props.onBack}
            />
            <MenuButton
                action={MenuAction.UNDO}
                onPress={props.onUndo}
                disabled={!props.canUndo}
            />
            <MenuButton
                action={MenuAction.NEW_GAME}
                onPress={props.onRestart}
                disabled={props.resetDisabled}
            />
        </View>
    );
}
