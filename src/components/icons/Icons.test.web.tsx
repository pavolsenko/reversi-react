import { act } from 'react';

import { AvatarIcon } from '@/components/icons/AvatarIcon';
import { HomeIcon } from '@/components/icons/HomeIcon';

jest.mock(
    '@react-native/assets-registry/registry',
    () => ({ getAssetByID: jest.fn() }),
    { virtual: true },
);

it('hides decorative SVGs without passing accessible to the DOM', async () => {
    const { createRoot } = jest.requireActual('react-dom/client');
    const container = document.createElement('div');
    const root = createRoot(container);
    const errors = jest.spyOn(console, 'error');

    try {
        await act(async () =>
            root.render(
                <>
                    <HomeIcon
                        size={24}
                        color="green"
                    />
                    <AvatarIcon
                        size={24}
                        color="green"
                    />
                </>,
            ),
        );

        expect(
            container.querySelectorAll('svg[aria-hidden="true"]'),
        ).toHaveLength(2);
        expect(errors.mock.calls.flat()).not.toContain('accessible');
    } finally {
        errors.mockRestore();
        await act(async () => root.unmount());
    }
});
