import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useAppearance } from '@/theme';
import { bottomMenuStyles, icon } from './bottomMenuStyles';

const paths = {
    home: 'M3 10L12 3L21 10V21H15V14H9V21H3Z',
    settings:
        'M19.19 9.53L21.85 10.26L21.85 13.74L19.19 14.47L18.83 15.33L20.19 17.74L17.74 20.19L15.33 18.83L14.47 19.19L13.74 21.85L10.26 21.85L9.53 19.19L8.67 18.83L6.26 20.19L3.81 17.74L5.17 15.33L4.81 14.47L2.15 13.74L2.15 10.26L4.81 9.53L5.17 8.67L3.81 6.26L6.26 3.81L8.67 5.17L9.53 4.81L10.26 2.15L13.74 2.15L14.47 4.81L15.33 5.17L17.74 3.81L20.19 6.26L18.83 8.67ZM15.2 12a3.2 3.2 0 1 1-6.4 0a3.2 3.2 0 1 1 6.4 0Z',
    profile: 'M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z',
};
export type Tab = keyof typeof paths;
export function BottomMenu({
    tab,
    onChange,
}: {
    tab: Tab;
    onChange: (tab: Tab) => void;
}) {
    const { colors, t } = useAppearance();
    const styles = bottomMenuStyles(colors);
    return (
        <View
            style={styles.bar}
            accessibilityRole="tablist"
        >
            {(['home', 'settings', 'profile'] as const).map((item) => {
                const selected = item === tab;
                return (
                    <Pressable
                        key={item}
                        accessibilityRole="tab"
                        accessibilityLabel={t[item]}
                        accessibilityState={{ selected }}
                        onPress={() => onChange(item)}
                        style={styles.tab}
                    >
                        <View
                            style={[styles.icon, selected && styles.highlight]}
                        >
                            <Svg
                                width={icon.size}
                                height={icon.size}
                                viewBox="0 0 24 24"
                            >
                                <Path
                                    d={paths[item]}
                                    fill="none"
                                    stroke={
                                        selected ? colors.accent : colors.muted
                                    }
                                    strokeWidth={icon.stroke}
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                />
                            </Svg>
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
