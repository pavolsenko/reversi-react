import { Pressable, Text, View } from 'react-native';

import { BoardPreview } from '@/components/grid/BoardPreview';
import { HeartIcon } from '@/components/icons/HeartIcon';
import { MedalIcon } from '@/components/icons/MedalIcon';
import { BoardId, medals, boards } from '@/constants/boards';
import { getStartGame } from '@/helpers/board';
import { Collection } from '@/helpers/collection';
import { VOID } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { gamePickerStyles } from '@/components/game/gamePickerStyles';

const complexityScale = { breakWeight: 5, high: 90, medium: 64 } as const;

interface BoardCardProps {
    id: BoardId;
    size: number;
    minHeight: number;
    record: Collection['records'][BoardId];
    favorite: boolean;
    onPlay: (id: BoardId) => void;
    onFavorite: (id: BoardId) => void;
}

export function BoardCard(props: BoardCardProps) {
    const { t, colors } = useAppearance();

    const styles = gamePickerStyles(colors);
    const board = getStartGame(props.id);
    const count = board.flat().filter((field) => field !== VOID).length;
    const record = props.record;
    const medal = record?.medal;
    const stats =
        record &&
        [
            t.wins + ' ' + record.wins,
            t.draws + ' ' + record.draws,
            t.losses + ' ' + record.losses,
        ].join(' · ');
    const breaks = boards[props.id].layout.filter((row) =>
        /#\.+#/.test(row),
    ).length;
    const complexity = count + breaks * complexityScale.breakWeight;
    const level =
        complexity > complexityScale.high
            ? 2
            : complexity > complexityScale.medium
              ? 1
              : 0;

    return (
        <View style={styles.boardSlot}>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={[
                    t[props.id],
                    t.fields + ' ' + count,
                    t.difficulty + ' ' + t.levels[level],
                    medal !== undefined ? t[medals[medal]] : null,
                    stats,
                ]
                    .filter(Boolean)
                    .join(', ')}
                onPress={() => props.onPlay(props.id)}
                style={({ pressed }) => [
                    styles.card,
                    styles.boardCard,
                    { minHeight: props.minHeight },
                    pressed && styles.pressed,
                ]}
            >
                {medal !== undefined && (
                    <View style={styles.medal}>
                        <MedalIcon
                            size={23}
                            level={medal}
                        />
                    </View>
                )}
                <BoardPreview
                    board={board}
                    size={props.size}
                />
                <Text style={styles.name}>{t[props.id]}</Text>
                <Text style={styles.description}>
                    {t.fields} · {count}
                </Text>
                <Text style={styles.stats}>{t.levels[level]}</Text>
                {stats && <Text style={styles.stats}>{stats}</Text>}
            </Pressable>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.favorites + ', ' + t[props.id]}
                accessibilityState={{ selected: props.favorite }}
                onPress={() => props.onFavorite(props.id)}
                style={styles.favorite}
            >
                <HeartIcon
                    filled={props.favorite}
                    color={props.favorite ? colors.accent : colors.muted}
                />
            </Pressable>
        </View>
    );
}
