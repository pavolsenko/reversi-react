import { render, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { boards } from '@/components/grid/finishes';
import { Grid } from '@/components/grid/Grid';
import { getStartGame } from '@/helpers/board';
import { GridCell } from '@/components/grid/GridCell';
import { GameMode, EMPTY, VOID, WHITE } from '@/interfaces/game';

import { gridStyles } from '@/components/grid/gridStyles';

it('paints the grid beneath playable squares and keeps holes transparent and equally sized', async () => {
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
    const square = screen.getByRole('button');
    const { flex, padding } = StyleSheet.flatten(square.props.style);

    expect(square).toHaveStyle({
        backgroundColor: boards.green.cell.borderColor,
    });
    expect(square.children[0]).toHaveStyle({
        backgroundColor: boards.green.cell.backgroundColor,
        margin: padding,
    });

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
        padding,
        backgroundColor: 'transparent',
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

it('marks a numbered legal move with a ring and keeps the value readable on the last white disc', async () => {
    const onMove = jest.fn();
    const view = await render(
        <GridCell
            x={0}
            y={0}
            field={EMPTY}
            value={5}
            legal
            lastMove={false}
            showMoves
            onMove={onMove}
        />,
    );
    expect(
        screen.getByTestId('cell-mark', { includeHiddenElements: true }).props,
    ).toMatchObject({ fill: null, r: 39 });
    await view.rerender(
        <GridCell
            x={0}
            y={0}
            field={WHITE}
            value={5}
            legal={false}
            lastMove
            showMoves
            onMove={onMove}
        />,
    );
    expect(screen.getByText('5')).toHaveStyle(gridStyles.darkValue);
    expect(screen.getByLabelText(/Last move/)).toBeVisible();
});
