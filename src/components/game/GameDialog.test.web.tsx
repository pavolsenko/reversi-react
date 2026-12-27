import { act } from 'react';

import { DialogMode } from '@/constants/navigation';
import { GameDialog } from '@/components/game/GameDialog';

jest.mock('@/components/icons/MedalIcon', () => ({ MedalIcon: jest.fn() }));

it('slides the dialog into place each time it opens', async () => {
    const { createRoot } = jest.requireActual('react-dom/client');
    const root = createRoot(document.createElement('div'));
    const settleMs = 300;

    async function show(visible: boolean) {
        await act(async () =>
            root.render(
                <GameDialog
                    mode={visible ? DialogMode.RESTART : null}
                    onCloseClick={jest.fn()}
                    onResetClick={jest.fn()}
                />,
            ),
        );
    }

    jest.useFakeTimers();
    try {
        for (let attempt = 0; attempt < 2; attempt++) {
            await show(true);
            const panel = document.querySelector<HTMLElement>(
                '[data-testid="game-dialog"]',
            );
            expect(panel?.style.transform).toContain('translateY(-6px)');
            await act(async () => {
                jest.advanceTimersByTime(settleMs);
            });
            expect(panel?.style.transform).toContain('translateY(0px)');
            await show(false);
        }
    } finally {
        await act(async () => root.unmount());
        jest.useRealTimers();
    }
});
