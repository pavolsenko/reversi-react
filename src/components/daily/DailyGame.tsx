import { useEffect } from 'react';

import { Game } from '@/components/game/Game';
import { Session } from '@/helpers/session';
import { useGame } from '@/hooks/useGame';

interface DailyGameProps {
    code: string;
    initial: Session;
    showMoves: boolean;
    showLastMove: boolean;
    save: (code: string, session: Session) => void;
    onBack: () => void;
}

export function DailyGame(props: DailyGameProps) {
    const game = useGame(props.initial.difficulty, true, props.initial);
    const save = props.save;
    const code = props.code;

    useEffect(() => {
        save(code, game.session);
    }, [save, code, game.session]);

    return (
        <Game
            dailyCode={code}
            game={game}
            showMoves={props.showMoves}
            showLastMove={props.showLastMove}
            onBack={props.onBack}
        />
    );
}
