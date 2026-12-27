import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';

import { GameMode } from '@/interfaces/game';
import { ChevronIcon } from '@/components/icons/ChevronIcon';
import { Career, formatDuration } from '@/helpers/statistics';
import { useAppearance } from '@/theme';

import { profileStyles } from '@/components/profile/profileStyles';

interface RecentGamesProps {
    games: Career['recent'];
}

export function RecentGames(props: RecentGamesProps) {
    const { colors, t } = useAppearance();
    const [expanded, setExpanded] = useState(false);

    const styles = profileStyles(colors);
    const results = { wins: t.whiteWon, losses: t.blackWon, draws: t.draw };

    if (!props.games.length) {
        return null;
    }

    return (
        <View style={[styles.row, styles.medalCard]}>
            <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setExpanded(!expanded)}
                style={styles.medalRow}
            >
                <Text style={[styles.label, styles.tier]}>{t.recentGames}</Text>
                <View style={expanded && styles.expanded}>
                    <ChevronIcon
                        direction="right"
                        color={colors.muted}
                    />
                </View>
            </Pressable>
            {expanded &&
                props.games.map((game, index) => {
                    const label = [
                        game.mode === GameMode.PUZZLE
                            ? t.puzzle
                            : t[game.boardId],
                        game.mode !== GameMode.STANDARD &&
                            game.mode !== GameMode.PUZZLE &&
                            t[game.mode],
                        game.local
                            ? t.multiplayer
                            : game.level !== null && t.levels[game.level],
                    ]
                        .filter(Boolean)
                        .join(' · ');
                    const result = [
                        results[game.outcome],
                        game.timeout && t.timeUp,
                        formatDuration(game.duration),
                    ]
                        .filter(Boolean)
                        .join(' · ');

                    return (
                        <View
                            accessible
                            key={index}
                            style={styles.entry}
                        >
                            <View style={styles.line}>
                                <Text style={[styles.tier, styles.label]}>
                                    {label}
                                </Text>
                                <Text style={styles.value}>
                                    {game.whiteCount}–{game.blackCount}
                                </Text>
                            </View>
                            <Text style={styles.detail}>{result}</Text>
                        </View>
                    );
                })}
        </View>
    );
}
