import { useState } from 'react';
import { Pressable, View, Text } from 'react-native';

import { GameResult } from '@/constants/game';
import { CareerStats } from '@/components/profile/CareerStats';
import { MenuScrollView } from '@/components/navigation/MenuScrollView';
import { AvatarIcon } from '@/components/icons/AvatarIcon';
import { ChevronIcon } from '@/components/icons/ChevronIcon';
import { MedalIcon } from '@/components/icons/MedalIcon';
import { boardIds, medals } from '@/constants/boards';
import { Collection } from '@/helpers/collection';
import { Difficulty } from '@/interfaces/game';
import { Statistics } from '@/helpers/session';
import { useAppearance } from '@/theme';

import { profileStyles, iconSize } from '@/components/profile/profileStyles';

interface ProfileProps {
    stats: Statistics;
    collection: Collection;
}

const medalOrder = [Difficulty.HARD, Difficulty.MEDIUM, Difficulty.EASY];

export function Profile(props: ProfileProps) {
    const { t, colors } = useAppearance();
    const [open, setOpen] = useState<Difficulty | null>(null);

    const styles = profileStyles(colors);

    function renderMedal(level: Difficulty) {
        const ids = boardIds.filter(
            (id) => props.collection.records[id]?.medal === level,
        );
        const label = t[medals[level]];
        const expanded = open === level;
        const disabled = ids.length === 0;
        const arrow = !disabled && (
            <ChevronIcon
                direction="right"
                color={colors.muted}
            />
        );

        return (
            <View
                key={level}
                style={[styles.row, styles.medalCard]}
            >
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={label + ' ' + ids.length}
                    disabled={disabled}
                    accessibilityState={{ expanded, disabled }}
                    onPress={() => setOpen(expanded ? null : level)}
                    style={styles.medalRow}
                >
                    <MedalIcon
                        level={level}
                        size={32}
                    />
                    <Text style={[styles.label, styles.tier]}>{label}</Text>
                    <Text style={styles.value}>{ids.length}</Text>
                    <View style={[styles.arrow, expanded && styles.expanded]}>
                        {arrow}
                    </View>
                </Pressable>
                {expanded &&
                    ids.map((id) => (
                        <Text
                            key={id}
                            style={styles.board}
                        >
                            {t[id]}
                        </Text>
                    ))}
            </View>
        );
    }

    return (
        <MenuScrollView contentContainerStyle={styles.page}>
            <View style={styles.avatar}>
                <AvatarIcon
                    size={iconSize}
                    color={colors.accent}
                />
            </View>
            <Text style={styles.name}>{t.guest}</Text>
            {(
                [GameResult.WINS, GameResult.LOSSES, GameResult.DRAWS] as const
            ).map((key) => (
                <View
                    key={key}
                    style={styles.row}
                >
                    <Text style={styles.label}>{t[key]}</Text>
                    <Text style={styles.value}>{props.stats[key]}</Text>
                </View>
            ))}
            <Text
                accessibilityRole="header"
                style={styles.heading}
            >
                {t.medals}
            </Text>
            {medalOrder.map(renderMedal)}
            <CareerStats
                career={props.collection.career}
                stats={props.stats}
            />
        </MenuScrollView>
    );
}
