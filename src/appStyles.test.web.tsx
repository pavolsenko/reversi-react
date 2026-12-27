import { StyleSheet } from 'react-native';

import { LayoutDirection } from '@/constants/layout';
import { light } from '@/theme';

import { appStyles } from '@/appStyles';
import { editorStyles } from '@/components/editor/editorStyles';
import { gamePickerStyles } from '@/components/game/gamePickerStyles';
import { gridStyles } from '@/components/grid/gridStyles';
import { homeStyles } from '@/components/home/homeStyles';

it('uses web writing direction for the screen and fixed left-to-right controls', () => {
    const styles = appStyles(light);
    const fixed = [
        styles.screen,
        editorStyles(light).grid,
        gamePickerStyles(light).codeInput,
        gridStyles.board,
        homeStyles(light).button,
    ];

    for (const style of fixed) {
        expect(StyleSheet.flatten(style)).toMatchObject({
            writingDirection: LayoutDirection.LTR,
        });
    }

    expect(StyleSheet.flatten([styles.screen, styles.rtl])).toMatchObject({
        writingDirection: LayoutDirection.RTL,
    });
});
