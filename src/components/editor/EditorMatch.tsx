import { useEffect } from 'react';
import { BackHandler } from 'react-native';

import { AppEvent } from '@/constants/platform';
import { Game } from '@/components/game/Game';
import { Preferences } from '@/helpers/preferences';
import { Session } from '@/helpers/session';
import { useGame } from '@/hooks/useGame';

interface EditorMatchProps {
    initial: Session;
    preferences: Preferences;
    onBack: () => void;
}

export function EditorMatch(props: EditorMatchProps) {
    const game = useGame(props.initial.difficulty, true, props.initial);
    const back = props.onBack;

    useEffect(() => {
        const listener = BackHandler.addEventListener(
            AppEvent.HARDWARE_BACK_PRESS,
            () => {
                back();
                return true;
            },
        );
        return () => listener.remove();
    }, [back]);

    return (
        <Game
            game={game}
            showMoves={props.preferences.showMoves}
            showLastMove={props.preferences.showLastMove}
            onBack={back}
        />
    );
}
