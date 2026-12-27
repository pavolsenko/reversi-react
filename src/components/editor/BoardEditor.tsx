import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { MenuButton } from '@/components/navigation/MenuButton';
import { ActionButton } from '@/components/navigation/ActionButton';
import { EditorMatch } from '@/components/editor/EditorMatch';
import { EditorGrid } from '@/components/grid/EditorGrid';
import {
    brushes,
    decode,
    encode,
    generate,
    Mirror,
    mirrors,
    opening,
    paint,
    resize,
} from '@/helpers/editor';
import { Preferences } from '@/helpers/preferences';
import { Session, startGame } from '@/helpers/session';
import { useBoards } from '@/hooks/useBoards';
import { Board, Field, VOID } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';
import { editorStyles } from '@/components/editor/editorStyles';

interface BoardEditorProps {
    preferences: Preferences;
    onExit: () => void;
}

export function BoardEditor(props: BoardEditorProps) {
    const { colors, t } = useAppearance();
    const [history, setHistory] = useState<
        { board: Board; previousName?: string }[]
    >(() => [{ board: resize(8, 8) }]);
    const [brush, setBrush] = useState<Field>(VOID);
    const [mirror, setMirror] = useState<Mirror>('off');
    const [match, setMatch] = useState<Session | null>(null);
    const { saved, busy, error, persist } = useBoards();
    const [name, setName] = useState('');
    const [input, setInput] = useState<string | null>(null);

    const controls = actionButtonStyles(colors);
    const styles = editorStyles(colors);
    const current = history[history.length - 1];
    const board = current.board;
    const width = board.length;
    const height = board[0].length;
    const moves = opening(board);
    const code = encode(board);
    const imported = input ? decode(input.trim()) : null;
    const key = name.trim();
    const existing = saved?.get(key);

    function edit(next: Board, title?: string) {
        setHistory([
            ...history.slice(-99),
            {
                board: next,
                previousName: title === undefined ? undefined : name,
            },
        ]);
        if (title !== undefined) setName(title);
        setInput(null);
    }

    function play(local: boolean) {
        setMatch(
            startGame(
                props.preferences.difficulty,
                undefined,
                'classic',
                'standard',
                0,
                undefined,
                local,
                board,
            ),
        );
    }

    function editUndo() {
        if (current.previousName !== undefined) setName(current.previousName);
        setHistory(history.slice(0, -1));
        setInput(null);
    }

    if (match)
        return (
            <EditorMatch
                initial={match}
                preferences={props.preferences}
                onBack={() => setMatch(null)}
            />
        );

    return (
        <ScrollView
            contentContainerStyle={styles.page}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.header}>
                <MenuButton
                    action="back"
                    onPress={props.onExit}
                />
                <Text
                    accessibilityRole="header"
                    style={styles.title}
                >
                    {t.editor}
                </Text>
                <MenuButton
                    action="undo"
                    disabled={history.length === 1}
                    onPress={editUndo}
                />
            </View>
            <View style={controls.row}>
                <ActionButton
                    label={t.width + ' −'}
                    symbol="−"
                    disabled={width <= 4}
                    onPress={() => edit(resize(width - 1, height, board))}
                />
                <Text style={styles.text}>
                    {t.width} {width}
                </Text>
                <ActionButton
                    label={t.width + ' +'}
                    symbol="+"
                    disabled={width >= 16}
                    onPress={() => edit(resize(width + 1, height, board))}
                />
                <ActionButton
                    label={t.height + ' −'}
                    symbol="−"
                    disabled={height <= 4}
                    onPress={() => edit(resize(width, height - 1, board))}
                />
                <Text style={styles.text}>
                    {t.height} {height}
                </Text>
                <ActionButton
                    label={t.height + ' +'}
                    symbol="+"
                    disabled={height >= 16}
                    onPress={() => edit(resize(width, height + 1, board))}
                />
            </View>
            <EditorGrid
                board={board}
                onPaint={(x, y) => edit(paint(board, x, y, brush, mirror))}
            />
            <View style={controls.row}>
                {brushes.map((field) => (
                    <ActionButton
                        key={field}
                        label={t[field]}
                        selected={brush === field}
                        onPress={() => setBrush(field)}
                    />
                ))}
            </View>
            <Text style={styles.text}>{t.symmetry}</Text>
            <View style={controls.row}>
                {mirrors.map((value) => (
                    <ActionButton
                        key={value}
                        label={t[value]}
                        selected={mirror === value}
                        onPress={() => setMirror(value)}
                    />
                ))}
            </View>
            <View style={controls.row}>
                <ActionButton
                    label={t.random}
                    onPress={() => edit(generate(width, height, mirror))}
                />
                <ActionButton
                    label={t.classic}
                    onPress={() => edit(resize(width, height))}
                />
            </View>
            <Text
                accessibilityLiveRegion="polite"
                style={styles.text}
            >
                {moves.valid
                    ? `${t.showMoves} · ${t.whiteName} ${moves.white} / ${t.blackName} ${moves.black}`
                    : t.noMoves}
            </Text>
            <View style={controls.row}>
                <ActionButton
                    primary
                    label={t.computer}
                    disabled={!moves.valid}
                    onPress={() => play(false)}
                />
                <ActionButton
                    primary
                    label={t.multiplayerDescription}
                    disabled={!moves.valid}
                    onPress={() => play(true)}
                />
            </View>
            <TextInput
                style={controls.input}
                placeholderTextColor={colors.muted}
                placeholder={t.boardName}
                accessibilityLabel={t.boardName}
                value={name}
                onChangeText={setName}
                maxLength={40}
            />
            <View style={controls.row}>
                <ActionButton
                    label={existing ? t.overwrite : t.save}
                    disabled={
                        !saved ||
                        busy ||
                        !key ||
                        !moves.valid ||
                        existing === board
                    }
                    onPress={() => persist(key, board)}
                />
                {existing && (
                    <ActionButton
                        label={t.remove}
                        disabled={busy}
                        onPress={() => persist(key, null)}
                    />
                )}
            </View>
            {error && <Text style={styles.text}>{t.storageError}</Text>}
            <View style={controls.row}>
                {saved &&
                    Array.from(saved, ([title, value]) => (
                        <ActionButton
                            key={title}
                            label={title}
                            selected={existing === value && board === value}
                            onPress={() => edit(value, title)}
                        />
                    ))}
            </View>
            <Text style={styles.text}>{t.boardCode}</Text>
            <TextInput
                style={controls.input}
                accessibilityLabel={t.boardCode}
                value={input ?? code}
                maxLength={88}
                selectTextOnFocus
                autoCapitalize="none"
                autoCorrect={false}
                multiline
                onChangeText={setInput}
            />
            <ActionButton
                label={t.importBoard}
                disabled={!imported}
                onPress={() => {
                    if (imported) edit(imported, '');
                }}
            />
        </ScrollView>
    );
}
