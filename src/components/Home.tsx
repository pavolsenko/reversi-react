import { Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Rect, Circle, Path } from 'react-native-svg';
import { cornerRadius, useAppearance } from '@/theme';
import { homeStyles, logo } from './homeStyles';

export function Home({
    onPlay,
    resume,
}: {
    onPlay: () => void;
    resume: boolean;
}) {
    const { t, colors } = useAppearance();
    const styles = homeStyles(colors);
    return (
        <ScrollView contentContainerStyle={styles.page}>
            <Text
                accessibilityRole="header"
                style={styles.title}
            >
                Reversi
            </Text>
            <View style={styles.center}>
                <Svg
                    width={logo.size}
                    height={logo.size}
                    viewBox="0 0 200 200"
                >
                    <Rect
                        x="2"
                        y="6"
                        width="196"
                        height="192"
                        rx={cornerRadius}
                        fill={logo.edge}
                    />
                    <Rect
                        x="2"
                        y="2"
                        width="196"
                        height="192"
                        rx={cornerRadius}
                        fill={logo.green}
                    />
                    <Path
                        d="M100 2V194 M2 98H198"
                        stroke={logo.edge}
                        strokeWidth={3}
                    />
                    {[0, 1, 2, 3].map((i) => {
                        const x = i % 2 ? 149 : 51;
                        const y = i < 2 ? 50 : 146;
                        const white = i === 0 || i === 3;
                        return (
                            <ViewDisc
                                key={i}
                                x={x}
                                y={y}
                                white={white}
                            />
                        );
                    })}
                </Svg>
            </View>
            <Pressable
                accessibilityRole="button"
                onPress={onPlay}
                style={({ pressed }) => [
                    styles.play,
                    pressed && styles.pressed,
                ]}
            >
                <Text style={styles.playText}>
                    {resume ? t.resume : t.play}
                </Text>
            </Pressable>
        </ScrollView>
    );
}
function ViewDisc({ x, y, white }: { x: number; y: number; white: boolean }) {
    return (
        <>
            <Circle
                cx={x}
                cy={y + 2}
                r={37}
                fill={white ? logo.rim : logo.shadow}
            />
            <Circle
                cx={x}
                cy={y - 2}
                r={37}
                fill={white ? logo.white : logo.black}
            />
        </>
    );
}
