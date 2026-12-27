import { Pressable, View } from 'react-native';

import { Screen } from '@/constants/navigation';
import { PlayIcon } from '@/components/icons/PlayIcon';
import { CalendarIcon } from '@/components/icons/CalendarIcon';
import { HomeIcon } from '@/components/icons/HomeIcon';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { ProfileIcon } from '@/components/icons/ProfileIcon';
import { useAppearance } from '@/theme';

import {
    bottomMenuStyles,
    iconSize,
} from '@/components/navigation/bottomMenuStyles';

const icons = {
    home: HomeIcon,
    dailyChallenges: CalendarIcon,
    settings: SettingsIcon,
    profile: ProfileIcon,
};

export type Tab = keyof typeof icons;

interface BottomMenuProps {
    onPlay: () => void;
    tab: Tab | null;
    onChange: (tab: Tab) => void;
}

const items = [
    Screen.HOME,
    Screen.DAILY_CHALLENGES,
    Screen.PLAY,
    Screen.PROFILE,
    Screen.SETTINGS,
] as const;

export function BottomMenu(props: BottomMenuProps) {
    const { colors, t } = useAppearance();

    const styles = bottomMenuStyles(colors);

    function renderItem(item: (typeof items)[number]) {
        if (item === Screen.PLAY) {
            const label = t.play;

            return (
                <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    onPress={props.onPlay}
                    style={styles.action}
                >
                    <View style={styles.play}>
                        <PlayIcon color={colors.onAccent} />
                    </View>
                </Pressable>
            );
        }

        const selected = item === props.tab;

        const Icon = icons[item];

        return (
            <Pressable
                key={item}
                accessibilityRole="tab"
                accessibilityLabel={t[item]}
                accessibilityState={{ selected }}
                onPress={() => props.onChange(item)}
                style={styles.tab}
            >
                <View style={[styles.icon, selected && styles.highlight]}>
                    <Icon
                        size={iconSize}
                        color={selected ? colors.accent : colors.muted}
                    />
                </View>
            </Pressable>
        );
    }

    return (
        <View>
            <View style={styles.background} />
            <View
                style={styles.bar}
                accessibilityRole="tablist"
            >
                {items.map(renderItem)}
            </View>
        </View>
    );
}
