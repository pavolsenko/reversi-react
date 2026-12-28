import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { MenuAction } from '@/constants/navigation';
import { BOARD_SIZE, Symmetry, BoardName } from '@/constants/game';
import { MenuButton } from '@/components/navigation/MenuButton';
import { ActionButton } from '@/components/navigation/ActionButton';
import { BoardCodeDialog } from '@/components/editor/BoardCodeDialog';
import { BoardLibraryDialog } from '@/components/editor/BoardLibraryDialog';
import { EditorMatch } from '@/components/editor/EditorMatch';
import { EditorGrid } from '@/components/grid/EditorGrid';
import { MultiplayerIcon } from '@/components/icons/MultiplayerIcon';
import { PlayIcon } from '@/components/icons/PlayIcon';
import {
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
import {
    GameMode,
    Board,
    Field,
    VOID,
    EMPTY,
    WHITE,
    BLACK,
} from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';
import { editorStyles } from '@/components/editor/editorStyles';

const brushes = [EMPTY, VOID, WHITE, BLACK] as const;

const maxUndoSteps = 99;

const EditorDialogMode = { LIBRARY: 'library', CODE: 'code' } as const;

type EditorDialogModeValue =
    (typeof EditorDialogMode)[keyof typeof EditorDialogMode];

const playerIconSize = 32;

interface BoardEditorProps {
    preferences: Preferences;
    onExit: () => void;
}

export function BoardEditor(props: BoardEditorProps) {
    const { colors, t, language } = useAppearance();
    const [history, setHistory] = useState<
        { board: Board; previousName?: string }[]
    >(() => [{ board: resize(BOARD_SIZE.standard, BOARD_SIZE.standard) }]);
    const [brush, setBrush] = useState<Field>(VOID);
    const [mirror, setMirror] = useState<Mirror>(Symmetry.OFF);
    const [match, setMatch] = useState<Session | null>(null);
    const library = useBoards();
    const [name, setName] = useState('');
    const [dialog, setDialog] = useState<EditorDialogModeValue | null>(null);

    const controls = actionButtonStyles(colors);
    const styles = editorStyles(colors);
    const current = history[history.length - 1];
    const board = current.board;
    const width = board.length;
    const height = board[0].length;
    const moves = opening(board);

    function buttonLabel(label: string) {
        return label.charAt(0).toLocaleUpperCase(language) + label.slice(1);
    }

    function edit(next: Board, title?: string) {
        setHistory([
            ...history.slice(-maxUndoSteps),
            {
                board: next,
                previousName: title === undefined ? undefined : name,
            },
        ]);
        if (title !== undefined) {
            setName(title);
        }
    }

    function loadBoard(next: Board, title = '') {
        edit(next, title);
        setDialog(null);
    }

    function play(local: boolean) {
        setMatch(
            startGame(
                props.preferences.difficulty,
                undefined,
                BoardName.CLASSIC,
                GameMode.STANDARD,
                0,
                undefined,
                local,
                board,
            ),
        );
    }

    function editUndo() {
        if (current.previousName !== undefined) {
            setName(current.previousName);
        }
        setHistory(history.slice(0, -1));
    }

    if (match) {
        return (
            <EditorMatch
                initial={match}
                preferences={props.preferences}
                onBack={() => setMatch(null)}
            />
        );
    }

    return (
        <>
            <ScrollView
                aria-hidden={dialog !== null}
                contentContainerStyle={styles.page}
                automaticallyAdjustKeyboardInsets
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <MenuButton
                        action={MenuAction.BACK}
                        onPress={props.onExit}
                    />
                    <Text
                        accessibilityRole="header"
                        style={styles.title}
                    >
                        {t.editor}
                    </Text>
                    <MenuButton
                        action={MenuAction.UNDO}
                        disabled={history.length === 1}
                        onPress={editUndo}
                    />
                </View>
                <View style={controls.row}>
                    <ActionButton
                        label={t.width + ' −'}
                        symbol="−"
                        disabled={width <= BOARD_SIZE.min}
                        onPress={() => edit(resize(width - 1, height, board))}
                    />
                    <Text style={styles.text}>
                        {t.width} {width}
                    </Text>
                    <ActionButton
                        label={t.width + ' +'}
                        symbol="+"
                        disabled={width >= BOARD_SIZE.max}
                        onPress={() => edit(resize(width + 1, height, board))}
                    />
                    <ActionButton
                        label={t.height + ' −'}
                        symbol="−"
                        disabled={height <= BOARD_SIZE.min}
                        onPress={() => edit(resize(width, height - 1, board))}
                    />
                    <Text style={styles.text}>
                        {t.height} {height}
                    </Text>
                    <ActionButton
                        label={t.height + ' +'}
                        symbol="+"
                        disabled={height >= BOARD_SIZE.max}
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
                            label={buttonLabel(t[field])}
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
                            label={buttonLabel(t[value])}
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
                        label={t.loadSave}
                        onPress={() => setDialog(EditorDialogMode.LIBRARY)}
                    />
                    <ActionButton
                        label={t.importBoard}
                        onPress={() => setDialog(EditorDialogMode.CODE)}
                    />
                </View>
                <ActionButton
                    primary
                    icon={<PlayIcon color={colors.onAccent} />}
                    label={t.againstComputer}
                    disabled={!moves.valid}
                    onPress={() => play(false)}
                />
                <ActionButton
                    primary
                    icon={
                        <MultiplayerIcon
                            size={playerIconSize}
                            color={colors.onAccent}
                        />
                    }
                    label={t.twoPlayers}
                    disabled={!moves.valid}
                    onPress={() => play(true)}
                />
            </ScrollView>
            {dialog === EditorDialogMode.LIBRARY && (
                <BoardLibraryDialog
                    library={library}
                    board={board}
                    valid={moves.valid}
                    name={name}
                    onNameChange={setName}
                    onLoad={loadBoard}
                    onClose={() => setDialog(null)}
                />
            )}
            {dialog === EditorDialogMode.CODE && (
                <BoardCodeDialog
                    code={encode(board)}
                    onImport={loadBoard}
                    onClose={() => setDialog(null)}
                />
            )}
        </>
    );
}
