import { Text, View } from 'react-native';

import { useAppearance } from '@/theme';

import { gameStyles } from '@/components/game/gameStyles';

interface ScoreboardProps {
    whiteCount: number;
    blackCount: number;
}

export function Scoreboard(props: ScoreboardProps) {
    const { t, colors } = useAppearance();

    const styles = gameStyles(colors);

    return (
        <View
            style={styles.scoreboard}
            accessible
            accessibilityLabel={`${t.whiteName} ${props.whiteCount}, ${t.blackName} ${props.blackCount}`}
        >
            <View style={styles.scoreGroup}>
                <View style={[styles.disc, styles.white]} />
                <Text style={styles.score}>{props.whiteCount}</Text>
            </View>
            <View style={styles.scoreGroup}>
                <Text style={styles.score}>{props.blackCount}</Text>
                <View style={[styles.disc, styles.black]} />
            </View>
        </View>
    );
}
