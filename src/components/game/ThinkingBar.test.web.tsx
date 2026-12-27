import { act } from 'react';
import { Platform } from 'react-native';

import { AppearanceContext, light } from '@/theme';
import { translations } from '@/translations';
import { Disc } from '@/components/grid/Disc';
import { WHITE, BLACK } from '@/interfaces/game';
import { ThinkingBar } from '@/components/game/ThinkingBar';

it('animates the progress indicator and disc flips on web', async () => {
    expect(Platform.OS).toBe('web');
    const { createRoot } = jest.requireActual('react-dom/client');
    const container = document.createElement('div');
    const root = createRoot(container);
    Object.defineProperty(document.documentElement, 'clientWidth', {
        value: 390,
        configurable: true,
    });
    window.dispatchEvent(new Event('resize'));

    jest.useFakeTimers();
    try {
        await act(async () =>
            root.render(
                <>
                    <ThinkingBar />
                    <Disc player={WHITE} />
                </>,
            ),
        );
        const bar = container.querySelector<HTMLElement>(
            '[role="progressbar"] > div',
        );
        expect(bar).toBeTruthy();
        const start = bar?.style.transform;

        await act(async () =>
            root.render(
                <>
                    <ThinkingBar />
                    <Disc player={BLACK} />
                </>,
            ),
        );

        const disc = container.lastElementChild as HTMLElement;
        const face = disc.lastElementChild as HTMLElement;

        expect(face.style.opacity).toBe('0');
        await act(async () => {
            jest.advanceTimersByTime(64);
        });
        expect(disc.style.transform).toMatch(/scaleX\(0\./);
        await act(async () => {
            jest.advanceTimersByTime(160);
        });
        expect(face.style.opacity).toBe('1');
        expect(bar?.style.transform).not.toBe(start);
    } finally {
        await act(async () => root.unmount());
        jest.useRealTimers();
        Reflect.deleteProperty(document.documentElement, 'clientWidth');
    }
});

it('shows a static thinking bar and changes discs immediately with reduced motion', async () => {
    const { createRoot } = jest.requireActual('react-dom/client');
    const container = document.createElement('div');
    const root = createRoot(container);
    try {
        for (const player of [WHITE, BLACK] as const) {
            await act(async () =>
                root.render(
                    <AppearanceContext.Provider
                        value={{
                            mode: 'light',
                            colors: light,
                            t: translations.en,
                            language: 'en',
                            material: 'walnut',
                            discs: 'glass',
                            reducedMotion: true,
                        }}
                    >
                        <ThinkingBar />
                        <Disc player={player} />
                    </AppearanceContext.Provider>,
                ),
            );
            const bar = container.querySelector<HTMLElement>(
                '[role="progressbar"] > div',
            );
            const face = container.lastElementChild
                ?.lastElementChild as HTMLElement;
            expect(bar?.style.transform).toBe('');
            expect(face.style.opacity).toBe(player === WHITE ? '0' : '1');
        }
    } finally {
        await act(async () => root.unmount());
    }
});
