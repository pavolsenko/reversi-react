import { Pressable, Text, View } from 'react-native';

import { HomeIcon } from '@/components/icons/HomeIcon';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { ProfileIcon } from '@/components/icons/ProfileIcon';
import { useAppearance } from '@/theme';

import {
    bottomMenuStyles,
    iconSize,
} from '@/components/navigation/bottomMenuStyles';

const icons = { home: HomeIcon, settings: SettingsIcon, profile: ProfileIcon };

export type Tab = keyof typeof icons;

interface BottomMenuProps {
    tab: Tab;
    onChange: (tab: Tab) => void;
}

export function BottomMenu(props: BottomMenuProps) {
    const { colors, t } = useAppearance();

    const styles = bottomMenuStyles(colors);

    return (
        <View
            style={styles.bar}
            accessibilityRole="tablist"
        >
            {(['home', 'settings', 'profile'] as const).map((item) => {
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
                        <View
                            style={[styles.icon, selected && styles.highlight]}
                        >
                            <Icon
                                size={iconSize}
                                color={selected ? colors.accent : colors.muted}
                            />
                        </View>
                        <Text
                            style={[styles.label, selected && styles.selected]}
                        >
                            {t[item]}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}
