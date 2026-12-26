import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { MenuScrollView } from '@/components/navigation/MenuScrollView';

it('fades overflowing content and clears the fade at the bottom or after resizing', async () => {
    await render(
        <MenuScrollView contentContainerStyle={{}}>
            <Text>Item</Text>
        </MenuScrollView>,
    );
    const scroll = screen.getByTestId('menu-scroll');

    await fireEvent(scroll, 'layout', {
        nativeEvent: { layout: { height: 400 } },
    });
    await fireEvent(scroll, 'contentSizeChange', 320, 400);
    expect(screen.queryByTestId('menu-fade')).toBeNull();
    await fireEvent(scroll, 'contentSizeChange', 320, 600);
    expect(screen.getByTestId('menu-fade')).toHaveStyle({ opacity: 1 });
    await fireEvent.scroll(scroll, {
        nativeEvent: { contentOffset: { x: 0, y: 200 } },
    });
    expect(screen.queryByTestId('menu-fade')).toBeNull();
    await fireEvent.scroll(scroll, {
        nativeEvent: { contentOffset: { x: 0, y: 180 } },
    });
    expect(screen.getByTestId('menu-fade')).toBeTruthy();
    await fireEvent(scroll, 'layout', {
        nativeEvent: { layout: { height: 640 } },
    });
    expect(screen.queryByTestId('menu-fade')).toBeNull();
});
