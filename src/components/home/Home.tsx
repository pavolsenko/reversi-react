import { Pressable, ScrollView, Text, View } from 'react-native';

import { Logo } from '@/components/home/Logo';
import { useAppearance } from '@/theme';

import { homeStyles } from '@/components/home/homeStyles';

interface HomeProps {
    onPlay: () => void;
    resume: boolean;
}

export function Home(props: HomeProps) {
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
                <Logo />
            </View>
            <Pressable
                accessibilityRole="button"
                onPress={props.onPlay}
                style={({ pressed }) => [
                    styles.play,
                    pressed && styles.pressed,
                ]}
            >
                <Text style={styles.playText}>
                    {props.resume ? t.resume : t.play}
                </Text>
            </Pressable>
        </ScrollView>
    );
}
