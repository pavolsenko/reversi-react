import { render, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { Grid } from '@/components/grid/Grid';
import { getStartGame } from '@/helpers/board';
import { GridCell } from '@/components/grid/GridCell';
import { GameMode, EMPTY, VOID } from '@/interfaces/game';

it('reserves the same border width for a transparent gap as for a playable square', async () => {
    const onMove = jest.fn();

    const cell = await render(
        <GridCell
            x={0}
            y={0}
            field={EMPTY}
            legal={false}
            lastMove={false}
            showMoves={false}
            onMove={onMove}
        />,
    );
    const { flex, borderWidth } = StyleSheet.flatten(
        screen.getByRole('button').props.style,
    );

    await cell.rerender(
        <GridCell
            x={0}
            y={0}
            field={VOID}
            legal={false}
            lastMove={false}
            showMoves={false}
            onMove={onMove}
        />,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.root).toHaveStyle({
        flex,
        borderWidth,
        backgroundColor: 'transparent',
        borderColor: 'transparent',
    });
});

it.each([GameMode.TERRITORY, GameMode.DOMINATION] as const)(
    'shows only the central scoring marks for %s',
    async (mode) => {
        await render(
            <Grid
                mode={mode}
                board={getStartGame('classic')}
                moves={[{ x: 2, y: 2 }]}
                lastMove={null}
                showMoves={true}
                onMove={jest.fn()}
            />,
        );

        expect(screen.queryByText('1')).toBeNull();
        expect(screen.queryAllByText('2')).toHaveLength(
            mode === GameMode.TERRITORY ? 24 : 0,
        );
        expect(screen.queryAllByText('5')).toHaveLength(
            mode === GameMode.TERRITORY ? 4 : 0,
        );

        if (mode === GameMode.DOMINATION) {
            const targets = screen.getAllByLabelText(/\+1$/);

            expect(targets).toHaveLength(4);
            const circles = within(targets[0]).getAllByTestId('cell-mark', {
                includeHiddenElements: true,
            });

            expect(circles).toHaveLength(2);
            for (const circle of circles) {
                expect(circle.props).toMatchObject({ cx: 50, cy: 50 });
            }
        }
    },
);
