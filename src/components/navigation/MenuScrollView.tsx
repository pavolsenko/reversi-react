import { ReactNode, ComponentRef, useRef, useState } from 'react';
import { ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useAppearance } from '@/theme';

import {
    fadeHeight,
    menuScrollStyles,
} from '@/components/navigation/menuScrollStyles';

interface MenuScrollViewProps {
    scroll?: { read: () => number; write: (offset: number) => void };
    children: ReactNode;
    contentContainerStyle: StyleProp<ViewStyle>;
}

function MenuFade() {
    const { colors } = useAppearance();

    return (
        <Svg
            aria-hidden={true}
            width="100%"
            height="100%"
        >
            <Defs>
                <LinearGradient
                    id="menuFade"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                >
                    <Stop
                        offset="0%"
                        stopColor={colors.background}
                        stopOpacity={0}
                    />
                    <Stop
                        offset="100%"
                        stopColor={colors.background}
                    />
                </LinearGradient>
            </Defs>
            <Rect
                width="100%"
                height="100%"
                fill="url(#menuFade)"
            />
        </Svg>
    );
}

export function MenuScrollView(props: MenuScrollViewProps) {
    const viewport = useRef<ComponentRef<typeof ScrollView>>(null);
    const restored = useRef(false);
    const metrics = useRef({ height: 0, content: 0, offset: 0 });
    const [opacity, setOpacity] = useState(0);

    function measure(change: Partial<typeof metrics.current>) {
        const { height, content, offset } = Object.assign(
            metrics.current,
            change,
        );
        const remaining = content - height - Math.max(0, offset);

        setOpacity(
            height && remaining > 1 ? Math.min(1, remaining / fadeHeight) : 0,
        );
    }

    function handleContentSizeChange(_: number, content: number) {
        if (!restored.current && content > 0) {
            restored.current = true;
            const offset = props.scroll?.read() ?? 0;

            if (offset) {
                viewport.current?.scrollTo({
                    y: offset,
                    animated: false,
                });
            }
        }
        measure({ content });
    }

    return (
        <View style={menuScrollStyles.container}>
            <ScrollView
                ref={viewport}
                testID="menu-scroll"
                contentContainerStyle={props.contentContainerStyle}
                onLayout={(event) =>
                    measure({ height: event.nativeEvent.layout.height })
                }
                onContentSizeChange={handleContentSizeChange}
                onScroll={(event) => {
                    const offset = Math.max(
                        0,
                        event.nativeEvent.contentOffset.y,
                    );

                    props.scroll?.write(offset);
                    measure({ offset });
                }}
                scrollEventThrottle={16}
            >
                {props.children}
            </ScrollView>
            {opacity > 0 && (
                <View
                    testID="menu-fade"
                    pointerEvents="none"
                    style={[menuScrollStyles.fade, { opacity }]}
                >
                    <MenuFade />
                </View>
            )}
        </View>
    );
}
