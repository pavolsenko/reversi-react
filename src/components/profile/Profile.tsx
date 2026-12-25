import { ScrollView, View, Text } from 'react-native';

import { AvatarIcon } from '@/components/icons/AvatarIcon';
import { Statistics } from '@/helpers/session';
import { useAppearance } from '@/theme';

import { profileStyles, iconSize } from '@/components/profile/profileStyles';

interface ProfileProps {
    stats: Statistics;
}

export function Profile(props: ProfileProps) {
    const { t, colors } = useAppearance();

    const styles = profileStyles(colors);

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.avatar}>
                <AvatarIcon
                    size={iconSize}
                    color={colors.accent}
                />
            </View>
            <Text style={styles.name}>{t.guest}</Text>
            {(['wins', 'losses', 'draws'] as const).map((key) => (
                <View
                    key={key}
                    style={styles.row}
                >
                    <Text style={styles.label}>{t[key]}</Text>
                    <Text style={styles.value}>{props.stats[key]}</Text>
                </View>
            ))}
        </ScrollView>
    );
}
