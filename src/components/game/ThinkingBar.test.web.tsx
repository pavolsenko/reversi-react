import { act } from 'react';
import { Platform } from 'react-native';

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
