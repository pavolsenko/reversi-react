import { useState } from 'react';
import {
    LayoutChangeEvent,
    Text,
    View,
    useWindowDimensions,
} from 'react-native';

import { GameMode } from '@/interfaces/game';
import { BookIcon } from '@/components/icons/BookIcon';
import { CalendarIcon } from '@/components/icons/CalendarIcon';
import { PlayIcon } from '@/components/icons/PlayIcon';
import type { en } from '@/translations/en';
import { Session } from '@/helpers/session';
import { dailyDateLabel } from '@/helpers/daily';
import { HomeButton } from '@/components/home/HomeButton';
import { ClassicIcon } from '@/components/icons/ClassicIcon';
import { Logo } from '@/components/home/Logo';
import { useAppearance } from '@/theme';

import { homeStyles } from '@/components/home/homeStyles';

const breakpoints = {
    compactHeight: 560,
    landscapeWidth: 540,
    landscapeHeight: 440,
    shortHeight: 340,
} as const;

interface HomeProps {
    onEditor: () => void;
    saved: Session | null;
    code: string;
    finished: boolean;
    onDaily?: () => void;
    onPlay: () => void;
    onTutorial: () => void;
}

function resumeLabel(saved: Session, t: typeof en) {
    const mode =
        saved.mode === GameMode.STANDARD ? t[saved.boardId] : t[saved.mode];

    if (saved.local) {
        return mode + ' · ' + t.multiplayer;
    }
    if (saved.mode === GameMode.PUZZLE) {
        return mode;
    }

    return mode + ' · ' + t.difficulty + ' ' + t.levels[saved.difficulty];
}

export function Home(props: HomeProps) {
    const { t, colors, language } = useAppearance();
    const windowSize = useWindowDimensions();
    const [size, setSize] = useState({
        width: windowSize.width,
        height: windowSize.height,
    });

    const compact = size.height < breakpoints.compactHeight;
    const landscape =
        size.width >= breakpoints.landscapeWidth &&
        size.height < breakpoints.landscapeHeight;
    const short = size.height < breakpoints.shortHeight;
    const styles = homeStyles(colors);

    const saved = props.saved;
    const detail = saved && resumeLabel(saved, t);
    const date = dailyDateLabel(props.code, language);
    const dailyLabel = [t.daily, date, props.finished && t.finished]
        .filter(Boolean)
        .join(', ');

    function measure(event: LayoutChangeEvent) {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width, height });
    }

    return (
        <View
            onLayout={measure}
            style={[
                styles.page,
                compact && styles.compactPage,
                landscape && styles.landscape,
            ]}
        >
            <View style={[styles.brand, landscape && styles.side]}>
                <Text
                    accessibilityRole="header"
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    style={[styles.title, compact && styles.smallTitle]}
                >
                    Reversi
                    <Text style={styles.subtitle}>{'\n'}Reimagined</Text>
                </Text>
                {!short && (
                    <Text
                        numberOfLines={2}
                        adjustsFontSizeToFit
                        style={styles.tagline}
                    >
                        {t.tagline}
                    </Text>
                )}
                {(!short || landscape) && (
                    <View style={styles.center}>
                        <Logo />
                    </View>
                )}
            </View>
            <View
                style={[
                    styles.actions,
                    landscape && styles.side,
                    compact && styles.tight,
                ]}
            >
                <HomeButton
                    label={saved ? t.continueGame : t.play}
                    accessibilityLabel={
                        saved ? t.continueGame + ', ' + detail : t.choose
                    }
                    description={detail ?? undefined}
                    primary
                    compact={compact}
                    icon={<PlayIcon color={colors.onAccent} />}
                    onPress={props.onPlay}
                />
                <HomeButton
                    label={t.daily}
                    accessibilityLabel={dailyLabel}
                    description={date}
                    compact={compact}
                    icon={
                        <CalendarIcon
                            finished={props.finished}
                            color={colors.accent}
                            size={32}
                        />
                    }
                    onPress={props.onDaily}
                />
                <View style={styles.row}>
                    <HomeButton
                        label={t.editor}
                        compact={compact}
                        half
                        icon={
                            <ClassicIcon
                                color={colors.accent}
                                size={32}
                            />
                        }
                        onPress={props.onEditor}
                    />
                    <HomeButton
                        label={t.tutorial}
                        compact={compact}
                        half
                        icon={<BookIcon color={colors.accent} />}
                        onPress={props.onTutorial}
                    />
                </View>
            </View>
        </View>
    );
}
