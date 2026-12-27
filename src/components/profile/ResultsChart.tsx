import { Text, View } from 'react-native';

import { Statistics } from '@/helpers/session';
import { useAppearance } from '@/theme';

import { profileStyles } from '@/components/profile/profileStyles';

interface ResultsChartProps {
    title: string;
    rows: { label: string; stats?: Statistics }[];
}

export function ResultsChart(props: ResultsChartProps) {
    const { colors, t, language } = useAppearance();

    const styles = profileStyles(colors);
    const rows = props.rows.flatMap(({ label, stats }) => {
        if (!stats) {
            return [];
        }
        const total = stats.wins + stats.losses + stats.draws;

        return total ? [{ label, stats, rate: stats.wins / total }] : [];
    });

    if (!rows.length) {
        return null;
    }

    return (
        <>
            <Text
                accessibilityRole="header"
                style={styles.heading}
            >
                {props.title}
            </Text>
            <View style={styles.panel}>
                <Text style={styles.legend}>
                    {[t.wins, t.losses, t.draws].join(' / ')} · {t.winRate}
                </Text>
                {rows.map(({ label, stats, rate }) => {
                    const values = [stats.wins, stats.losses, stats.draws]
                        .map((n) => n.toLocaleString(language))
                        .join(' / ');

                    return (
                        <View
                            key={label}
                            accessible
                            style={styles.entry}
                        >
                            <View style={styles.line}>
                                <Text style={[styles.tier, styles.label]}>
                                    {label}
                                </Text>
                                <Text style={styles.detail}>{values}</Text>
                                <Text style={styles.value}>
                                    {rate.toLocaleString(language, {
                                        style: 'percent',
                                    })}
                                </Text>
                            </View>
                            <View style={styles.track}>
                                <View
                                    style={[
                                        styles.bar,
                                        { width: `${rate * 100}%` },
                                    ]}
                                />
                            </View>
                        </View>
                    );
                })}
            </View>
        </>
    );
}
