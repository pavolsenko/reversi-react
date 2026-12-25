import { View, Text } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useAppearance } from '@/theme';
import { profileStyles, iconSize } from './profileStyles';

export function Profile() {
    const { t, colors } = useAppearance();
    const styles = profileStyles(colors);
    return (
        <View style={styles.page}>
            <View style={styles.avatar}>
                <Svg
                    width={iconSize}
                    height={iconSize}
                    viewBox="0 0 24 24"
                    fill={colors.accent}
                >
                    <Circle
                        cx="12"
                        cy="7"
                        r="4.5"
                    />
                    <Path d="M3 21a9 7.5 0 0 1 18 0Z" />
                </Svg>
            </View>
            <Text style={styles.name}>{t.guest}</Text>
        </View>
    );
}
