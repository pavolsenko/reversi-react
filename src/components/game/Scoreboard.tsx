import { View } from 'react-native';

import { pieces } from '@/components/grid/finishes';
import { AnimatedScore } from '@/components/game/AnimatedScore';
import { useAppearance } from '@/theme';

import { gameStyles } from '@/components/game/gameStyles';

interface ScoreboardProps {
    whiteCount: number;
    blackCount: number;
}

export function Scoreboard(props: ScoreboardProps) {
    const { t, colors, discs } = useAppearance();

    const styles = gameStyles(colors);

    return (
        <View
            style={styles.scoreboard}
            accessible
            accessibilityLabel={`${t.whiteName} ${props.whiteCount}, ${t.blackName} ${props.blackCount}`}
        >
            <View style={styles.scoreGroup}>
                <View style={[styles.disc, pieces[discs].white]} />
                <AnimatedScore count={props.whiteCount} />
            </View>
            <View style={styles.scoreGroup}>
                <AnimatedScore count={props.blackCount} />
                <View style={[styles.disc, pieces[discs].black]} />
            </View>
        </View>
    );
}
