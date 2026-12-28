import { ReactNode, useContext, useState } from 'react';
import { LayoutChangeEvent, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { boardLayout } from '@/components/game/boardLayout';
import { Scoreboard } from '@/components/game/Scoreboard';
import { Board } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { gameStyles, scoreGap } from '@/components/game/gameStyles';

interface GameBoardProps {
    board: Board;
    whiteCount: number;
    blackCount: number;
    children: ReactNode;
}

export function GameBoard(props: GameBoardProps) {
    const { colors } = useAppearance();
    const { scale, height: screenHeight } = useWindowDimensions();
    const insets = useContext(SafeAreaInsetsContext);
    const [space, setSpace] = useState({ width: 0, height: 0, y: 0 });
    const [scoreHeight, setScoreHeight] = useState(0);

    const styles = gameStyles(colors);
    const layout = boardLayout(
        props.board,
        space,
        screenHeight / 2 - (insets?.top ?? 0),
        scoreHeight + scoreGap,
        scale,
    );

    function measureSpace(event: LayoutChangeEvent) {
        const { width, height, y } = event.nativeEvent.layout;
        setSpace({ width, height, y });
    }

    function measureScore(event: LayoutChangeEvent) {
        setScoreHeight(event.nativeEvent.layout.height);
    }

    return (
        <View
            style={styles.boardSpace}
            onLayout={measureSpace}
        >
            <View style={[styles.content, layout]}>
                <View onLayout={measureScore}>
                    <Scoreboard
                        whiteCount={props.whiteCount}
                        blackCount={props.blackCount}
                    />
                </View>
                {props.children}
            </View>
        </View>
    );
}
