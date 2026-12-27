import { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';

import { PhoneIcon } from '@/components/icons/PhoneIcon';
import { WifiIcon } from '@/components/icons/WifiIcon';
import { WifiLobby } from '@/components/game/WifiLobby';
import { supportsWifi } from '@/hooks/useWifi';
import { Room } from '@/helpers/room';
import { MenuScrollView } from '@/components/navigation/MenuScrollView';
import { BoardCard } from '@/components/game/BoardCard';
import {
    BoardFilter,
    Collection,
    randomBoard,
    visibleBoards,
} from '@/helpers/collection';
import { GameDialog } from '@/components/game/GameDialog';
import { BoardPreview } from '@/components/grid/BoardPreview';
import { MenuButton } from '@/components/navigation/MenuButton';
import { PlayIcon } from '@/components/icons/PlayIcon';
import { ReverseIcon } from '@/components/icons/ReverseIcon';
import { BlitzIcon } from '@/components/icons/BlitzIcon';
import { PuzzleIcon } from '@/components/icons/PuzzleIcon';
import { EnduranceIcon } from '@/components/icons/EnduranceIcon';
import { MultiplayerIcon } from '@/components/icons/MultiplayerIcon';
import { TerritoryIcon } from '@/components/icons/TerritoryIcon';
import { DominationIcon } from '@/components/icons/DominationIcon';
import { DecayIcon } from '@/components/icons/DecayIcon';
import { ClassicIcon } from '@/components/icons/ClassicIcon';
import { ReimaginedIcon } from '@/components/icons/ReimaginedIcon';
import { DiceIcon } from '@/components/icons/DiceIcon';
import { BoardId, puzzles, collections } from '@/constants/boards';
import { getStartGame, randomIndex } from '@/helpers/board';
import { Session } from '@/helpers/session';
import { Mode } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { gamePickerStyles } from '@/components/game/gamePickerStyles';

const opponents = {
    computer: PhoneIcon,
    local2p: MultiplayerIcon,
    online2p: WifiIcon,
};
export type Opponent = keyof typeof opponents;

interface GamePickerProps {
    opponent: Opponent;
    onOpponent: (value: Opponent) => void;
    onRoom: (room: Room) => void;
    collection: Collection;
    onFavorite: (id: BoardId) => void;
    filter: BoardFilter;
    onFilter: (filter: BoardFilter) => void;
    scroll: { read: () => number; write: (offset: number) => void };
    browsing: boolean;
    saved: Session | null;
    onBrowse: () => void;
    onBack: () => void;
    onPlay: (id?: BoardId, mode?: Mode, puzzle?: number) => void;
}

const modeIcons = {
    reverse: ReverseIcon,
    blitz: BlitzIcon,
    puzzle: PuzzleIcon,
    endurance: EnduranceIcon,
    territory: TerritoryIcon,
    domination: DominationIcon,
    decay: DecayIcon,
};

const filters: BoardFilter[] = [
    'all',
    'favorites',
    'recent',
    ...(Object.keys(collections) as (keyof typeof collections)[]),
];

export function GamePicker(props: GamePickerProps) {
    const { colors, t } = useAppearance();
    const { width, fontScale } = useWindowDimensions();
    const [pending, setPending] = useState<{
        id: BoardId;
        mode: Mode;
        puzzle: number;
    } | null>(null);

    const styles = gamePickerStyles(colors);
    const online = props.opponent === 'online2p';
    const saved = online ? null : props.saved;
    const savedName =
        saved && (saved.mode === 'standard' ? t[saved.boardId] : t[saved.mode]);
    const savedDetail =
        saved &&
        (saved.local
            ? t.multiplayer
            : saved.mode === 'puzzle'
              ? t[saved.boardId]
              : t.difficulty + ' ' + t.levels[saved.difficulty]);
    const cardWidth = (Math.min(568, width) - 32) * 0.48;
    const size = Math.min(100, Math.max(44, cardWidth - 92 * fontScale));
    const minHeight = Math.max(cardWidth, size + 84 * fontScale);
    const modes = [
        {
            name: t.classic,
            description: t.classicDescription,
            Icon: ClassicIcon,
            choose: () => start('classic'),
        },
        {
            name: 'Reimagined',
            description: t.shapesDescription,
            Icon: ReimaginedIcon,
            choose: props.onBrowse,
        },
        {
            name: t.random,
            description: t.randomDescription,
            Icon: DiceIcon,
            choose: () => start(randomBoard(props.collection)),
        },
        ...(
            [
                'reverse',
                'blitz',
                'puzzle',
                'endurance',
                'territory',
                'domination',
                'decay',
            ] as const
        )
            .filter(
                (mode) =>
                    !online &&
                    (props.opponent === 'computer' || mode !== 'endurance'),
            )
            .map((mode) => ({
                name: t[mode],
                description: t[`${mode}Description` as const],
                Icon: modeIcons[mode],
                choose: () =>
                    start(mode === 'puzzle' ? 'mini' : 'classic', mode),
            })),
    ];

    function start(id: BoardId, mode: Mode = 'standard') {
        if (online) {
            props.onRoom({ board: getStartGame(id) });
            return;
        }
        const puzzle = mode === 'puzzle' ? randomIndex(puzzles) : 0;

        if (saved) setPending({ id, mode, puzzle });
        else props.onPlay(id, mode, puzzle);
    }

    function renderOpponent(value: Opponent) {
        const selected = props.opponent === value;
        const Icon = opponents[value];

        return (
            <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={t[value]}
                accessibilityHint={
                    value === 'local2p' ? t.multiplayerDescription : undefined
                }
                onPress={() => props.onOpponent(value)}
                style={[
                    styles.chip,
                    styles.opponent,
                    selected && styles.selected,
                ]}
            >
                <Icon
                    size={20}
                    color={selected ? colors.onAccent : colors.accent}
                />
                <Text
                    style={[
                        styles.filter,
                        styles.opponentText,
                        selected && styles.active,
                    ]}
                >
                    {t[value]}
                </Text>
            </Pressable>
        );
    }

    function renderFilter(item: BoardFilter) {
        const selected = item === props.filter;
        const disabled =
            (item === 'favorites' || item === 'recent') &&
            !props.collection[item].length;

        return (
            <Pressable
                key={item}
                accessibilityRole="button"
                disabled={disabled}
                accessibilityState={{ selected, disabled }}
                style={[
                    styles.chip,
                    selected && styles.selected,
                    disabled && styles.disabled,
                ]}
                onPress={() => {
                    if (!selected) props.onFilter(item);
                }}
            >
                <Text style={[styles.filter, selected && styles.active]}>
                    {t[item]}
                </Text>
            </Pressable>
        );
    }

    function renderBoard(id: BoardId) {
        return (
            <BoardCard
                key={id}
                id={id}
                size={size}
                minHeight={minHeight}
                favorite={props.collection.favorites.includes(id)}
                record={props.collection.records[id]}
                onPlay={start}
                onFavorite={props.onFavorite}
            />
        );
    }

    function renderMode(mode: (typeof modes)[number]) {
        return (
            <Pressable
                key={mode.name}
                accessibilityRole="button"
                onPress={mode.choose}
                style={({ pressed }) => [
                    styles.card,
                    { minHeight },
                    pressed && styles.pressed,
                ]}
            >
                <View style={[styles.art, { height: size }]}>
                    <mode.Icon
                        color={colors.accent}
                        size={size * 0.8}
                    />
                </View>
                <Text style={styles.name}>{mode.name}</Text>
                <Text style={[styles.description, styles.summary]}>
                    {mode.description}
                </Text>
            </Pressable>
        );
    }

    return (
        <MenuScrollView
            key={props.browsing ? props.filter : 'modes'}
            scroll={props.browsing ? props.scroll : undefined}
            contentContainerStyle={styles.page}
        >
            <View style={styles.header}>
                {props.browsing && (
                    <View style={styles.back}>
                        <MenuButton
                            action="back"
                            onPress={props.onBack}
                        />
                    </View>
                )}
                <Text
                    accessibilityRole="header"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[styles.title, props.browsing && styles.insetTitle]}
                >
                    {props.browsing ? 'Reimagined' : t.choose}
                </Text>
            </View>
            <View style={styles.opponents}>
                {(Object.keys(opponents) as Opponent[]).map(renderOpponent)}
            </View>
            {online && (!props.browsing || !supportsWifi) && (
                <WifiLobby onRoom={props.onRoom} />
            )}
            {!props.browsing && saved && (
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={[
                        t.resume,
                        savedName,
                        savedDetail,
                        t.whiteName + ' ' + saved.whiteCount,
                        t.blackName + ' ' + saved.blackCount,
                    ].join(', ')}
                    style={styles.resume}
                    onPress={() => props.onPlay()}
                >
                    <BoardPreview
                        board={saved.board}
                        size={64}
                    />
                    <View style={styles.details}>
                        <Text style={styles.name}>{t.resume}</Text>
                        <Text style={styles.meta}>
                            {savedName} · {savedDetail}
                        </Text>
                        <Text style={styles.meta}>
                            {t.whiteName} {saved.whiteCount} · {t.blackName}{' '}
                            {saved.blackCount}
                        </Text>
                    </View>
                    <PlayIcon color={colors.accent} />
                </Pressable>
            )}
            {props.browsing && (!online || supportsWifi) && (
                <View style={styles.filters}>{filters.map(renderFilter)}</View>
            )}
            {(!online || supportsWifi) && (
                <View style={styles.grid}>
                    {props.browsing
                        ? visibleBoards(props.collection, props.filter).map(
                              renderBoard,
                          )
                        : modes.map(renderMode)}
                </View>
            )}
            {pending && (
                <GameDialog
                    mode="replace"
                    onCloseClick={() => setPending(null)}
                    onResetClick={() =>
                        props.onPlay(pending.id, pending.mode, pending.puzzle)
                    }
                />
            )}
        </MenuScrollView>
    );
}
