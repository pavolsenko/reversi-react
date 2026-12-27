import { Text, View } from 'react-native';

import { ResultsChart } from '@/components/profile/ResultsChart';
import { RecentGames } from '@/components/profile/RecentGames';
import { Career, computerResults, formatDuration } from '@/helpers/statistics';
import { Statistics } from '@/helpers/session';
import { difficultyLevels, modes } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { profileStyles } from '@/components/profile/profileStyles';

interface CareerStatsProps {
    career: Career;
    stats: Statistics;
}

export function CareerStats(props: CareerStatsProps) {
    const { t, colors, language } = useAppearance();

    const styles = profileStyles(colors);
    const career = props.career;
    const total = props.stats.wins + props.stats.losses + props.stats.draws;
    const rate = total
        ? (props.stats.wins / total).toLocaleString(language, {
              style: 'percent',
          })
        : '—';
    const average = career.games
        ? formatDuration(career.duration / career.games)
        : '—';
    const rows = [
        [t.winRate, rate],
        ...(['streak', 'longest', 'margin', 'comeback', 'flips'] as const).map(
            (key) => [
                t[key],
                career.games ? career[key].toLocaleString(language) : '—',
            ],
        ),
        [t.averageTime, average],
    ];
    const opponents = [
        { label: t.computer, stats: computerResults(career) },
        { label: t.multiplayer, stats: career.multiplayer },
    ];

    return (
        <>
            <Text
                accessibilityRole="header"
                style={styles.heading}
            >
                {t.statistics}
            </Text>
            <View style={styles.panel}>
                {rows.map(([label, value]) => (
                    <View
                        key={label}
                        accessible
                        style={styles.metric}
                    >
                        <Text style={[styles.label, styles.tier]}>{label}</Text>
                        <Text style={styles.value}>{value}</Text>
                    </View>
                ))}
            </View>
            <ResultsChart
                title={t.opponent}
                rows={opponents}
            />
            <ResultsChart
                title={t.difficulty}
                rows={difficultyLevels.map((level) => ({
                    label: t.levels[level],
                    stats: career.byLevel[level],
                }))}
            />
            <ResultsChart
                title={t.gameMode}
                rows={modes.map((mode) => ({
                    label: t[mode],
                    stats: career.byMode[mode],
                }))}
            />
            <RecentGames games={career.recent} />
        </>
    );
}
