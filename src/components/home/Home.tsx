import { Pressable, Text, View } from 'react-native';

import { CalendarIcon } from '@/components/icons/CalendarIcon';
import { PlayIcon } from '@/components/icons/PlayIcon';
import { Session } from '@/helpers/session';
import { dailyDateLabel } from '@/helpers/daily';
import { MenuScrollView } from '@/components/navigation/MenuScrollView';
import { Logo } from '@/components/home/Logo';
import { useAppearance } from '@/theme';

import { homeStyles } from '@/components/home/homeStyles';

interface HomeProps {
    saved: Session | null;
    code: string;
    finished: boolean;
    onDaily?: () => void;
    onPlay: () => void;
}

export function Home(props: HomeProps) {
    const { t, colors, language } = useAppearance();

    const styles = homeStyles(colors);

    const saved = props.saved;
    const mode =
        saved && (saved.mode === 'standard' ? t[saved.boardId] : t[saved.mode]);
    const detail =
        saved &&
        [
            mode,
            saved.local
                ? t.multiplayer
                : saved.mode === 'puzzle'
                  ? null
                  : t.levels[saved.difficulty],
        ]
            .filter(Boolean)
            .join(' · ');
    const daily =
        dailyDateLabel(props.code, language) +
        (props.finished ? ' · ✓ ' + t.finished : '');

    const subtitle = detail && (
        <Text style={[styles.small, styles.light]}>{detail}</Text>
    );

    return (
        <MenuScrollView contentContainerStyle={styles.page}>
            <Text
                accessibilityRole="header"
                style={styles.title}
            >
                Reversi<Text style={styles.subtitle}>{'\n'}Reimagined</Text>
            </Text>
            <Text style={styles.tagline}>{t.tagline}</Text>
            <View style={styles.center}>
                <Logo />
            </View>
            <View style={styles.actions}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                        saved ? t.continueGame + ', ' + detail : t.choose
                    }
                    onPress={props.onPlay}
                    style={({ pressed }) => [
                        styles.button,
                        styles.primary,
                        pressed && styles.pressed,
                    ]}
                >
                    <PlayIcon color={colors.onAccent} />
                    <View style={styles.copy}>
                        <Text style={[styles.label, styles.light]}>
                            {saved ? t.continueGame : t.play}
                        </Text>
                        {subtitle}
                    </View>
                </Pressable>
                <Pressable
                    accessibilityRole="button"
                    disabled={!props.onDaily}
                    onPress={props.onDaily}
                    style={({ pressed }) => [
                        styles.button,
                        pressed && styles.pressed,
                    ]}
                >
                    <CalendarIcon
                        color={colors.accent}
                        size={32}
                    />
                    <View style={styles.copy}>
                        <Text style={styles.label}>{t.dailyChallenge}</Text>
                        <Text style={styles.small}>{daily}</Text>
                    </View>
                </Pressable>
            </View>
        </MenuScrollView>
    );
}
