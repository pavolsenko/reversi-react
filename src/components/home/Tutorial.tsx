import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { MenuAction } from '@/constants/navigation';
import { MenuButton } from '@/components/navigation/MenuButton';
import { Scoreboard } from '@/components/game/Scoreboard';
import { Grid } from '@/components/grid/Grid';
import { MenuScrollView } from '@/components/navigation/MenuScrollView';
import { getValidMovesForPlayer, parseLayout } from '@/helpers/board';
import { applyMoveForPlayer, scores } from '@/helpers/game';
import { GameMode, BLACK, Move, WHITE } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { tutorialStyles } from '@/components/home/tutorialStyles';

interface TutorialProps {
    onExit: () => void;
}

const lessons = [
    {
        board: parseLayout(['####', '#WB#', '####', '####']),
        prompt: 'captureLesson',
        feedback: 'captureResult',
        retry: null,
    },
    {
        board: parseLayout(['####', '##BW', '#B##', '#W##']),
        prompt: 'linesLesson',
        feedback: 'linesResult',
        retry: null,
    },
    {
        board: parseLayout(['#BW#', '####', '#BBW', '####']),
        prompt: 'cornerLesson',
        feedback: 'cornerResult',
        retry: 'cornerRetry',
        answer: { x: 0, y: 0 },
    },
    {
        board: parseLayout(['WB#W', 'BBW#', '#BW#', 'BBBB']),
        prompt: 'edgeLesson',
        feedback: 'edgeResult',
        retry: 'edgeRetry',
        answer: { x: 2, y: 0 },
    },
    {
        board: parseLayout(['##B#', '#WBW', 'WBWW', 'B#B#']),
        prompt: 'trapLesson',
        feedback: 'trapResult',
        retry: 'trapRetry',
        answer: { x: 1, y: 3 },
    },
    {
        board: parseLayout(['#BBB', 'WBBB', 'WBBB', 'W#BW']),
        prompt: 'passLesson',
        feedback: 'passResult',
        retry: 'passRetry',
        answer: { x: 1, y: 3 },
    },
    {
        board: parseLayout(['WWWB', 'WWWB', 'WBWB', '##BB']),
        prompt: 'finalLesson',
        autoReply: true,
        feedback: 'finalResult',
        retry: 'finalRetry',
        answer: { x: 0, y: 3 },
    },
] as const;

export function Tutorial(props: TutorialProps) {
    const { colors, t, language } = useAppearance();
    const [step, setStep] = useState(0);
    const [move, setMove] = useState<Move | null>(null);

    const styles = tutorialStyles(colors);
    const lesson = lessons[step];
    const last = step === lessons.length - 1;
    const initial = lesson.board;
    const played = move ? applyMoveForPlayer(initial, WHITE, move) : initial;
    const reply =
        move && 'autoReply' in lesson && lesson.autoReply
            ? getValidMovesForPlayer(played, BLACK)[0]
            : null;
    const board = reply ? applyMoveForPlayer(played, BLACK, reply) : played;
    const moves = move ? [] : getValidMovesForPlayer(initial, WHITE);
    const { whiteCount, blackCount } = scores(board, GameMode.STANDARD);
    const retry =
        move &&
        lesson.retry &&
        (move.x !== lesson.answer.x || move.y !== lesson.answer.y)
            ? lesson.retry
            : null;
    const message = move ? t[retry ?? lesson.feedback] : t[lesson.prompt];

    function advance() {
        setMove(null);
        if (retry) {
            return;
        }
        if (last) {
            props.onExit();
        } else {
            setStep(step + 1);
        }
    }

    return (
        <MenuScrollView
            key={step}
            contentContainerStyle={styles.page}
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
                    {lesson.retry ? t.strategy : t.tutorial}
                </Text>
                <View style={styles.square}>
                    <Text
                        adjustsFontSizeToFit
                        numberOfLines={1}
                        style={styles.action}
                    >
                        {(step + 1).toLocaleString(language)}/
                        {lessons.length.toLocaleString(language)}
                    </Text>
                </View>
            </View>
            <Text
                accessibilityLiveRegion="polite"
                style={styles.message}
            >
                {message}
            </Text>
            <Scoreboard
                whiteCount={whiteCount}
                blackCount={blackCount}
            />
            <Grid
                board={board}
                moves={moves}
                showMoves={true}
                lastMove={reply ?? move}
                onMove={(x, y) => setMove({ x, y })}
            />
            {move && (
                <Pressable
                    accessibilityRole="button"
                    onPress={advance}
                    style={styles.button}
                >
                    <Text style={styles.buttonText}>
                        {retry ? t.undo : last ? t.finished : t.nextLesson}
                    </Text>
                </Pressable>
            )}
        </MenuScrollView>
    );
}
