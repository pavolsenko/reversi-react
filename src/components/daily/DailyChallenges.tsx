import { Pressable, Text, View } from 'react-native';

import { DAYS_PER_WEEK } from '@/constants/platform';
import { ArrowDirection } from '@/constants/navigation';
import { CalendarDay } from '@/components/daily/CalendarDay';
import { isRTL } from '@/translations';
import { dailyCode } from '@/helpers/daily';
import { Progress } from '@/hooks/useDaily';
import { MenuScrollView } from '@/components/navigation/MenuScrollView';
import { ChevronIcon } from '@/components/icons/ChevronIcon';
import { useAppearance } from '@/theme';

import { dailyChallengesStyles } from '@/components/daily/dailyChallengesStyles';

interface DailyChallengesProps {
    month: Date;
    onMonth: (date: Date) => void;
    today: string;
    progress: Progress | null;
    onPlay: (code: string) => void;
}

export function DailyChallenges(props: DailyChallengesProps) {
    const { colors, t, language } = useAppearance();

    const month = props.month;
    const styles = dailyChallengesStyles(colors);
    const year = month.getFullYear();
    const index = month.getMonth();
    const offset =
        (new Date(year, index, 1).getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
    const count = new Date(year, index + 1, 0).getDate();
    const heading = new Intl.DateTimeFormat(language, {
        calendar: 'gregory',
        month: 'long',
        year: 'numeric',
    });
    const weekday = new Intl.DateTimeFormat(language, { weekday: 'short' });
    const fullDate = new Intl.DateTimeFormat(language, {
        calendar: 'gregory',
        dateStyle: 'full',
    });

    function monthButton(direction: number) {
        const target = new Date(year, index + direction, 1);
        const disabled = direction > 0 && dailyCode(target) > props.today;

        return (
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={heading.format(target)}
                accessibilityState={{ disabled }}
                disabled={disabled}
                onPress={() => props.onMonth(target)}
                style={[styles.arrow, disabled && styles.future]}
            >
                <ChevronIcon
                    direction={
                        direction < 0 !== isRTL(language)
                            ? ArrowDirection.LEFT
                            : ArrowDirection.RIGHT
                    }
                    color={colors.accent}
                />
            </Pressable>
        );
    }

    return (
        <MenuScrollView contentContainerStyle={styles.page}>
            <Text
                accessibilityRole="header"
                style={styles.title}
            >
                {t.dailyChallenges}
            </Text>
            <View style={styles.card}>
                <View style={styles.row}>
                    {monthButton(-1)}
                    <Text style={styles.month}>{heading.format(month)}</Text>
                    {monthButton(1)}
                </View>
                <View style={styles.grid}>
                    {Array.from({ length: DAYS_PER_WEEK }, (_, i) => (
                        <Text
                            key={i}
                            style={styles.weekday}
                        >
                            {weekday.format(
                                new Date(year, index, 1 - offset + i),
                            )}
                        </Text>
                    ))}
                    {Array.from({ length: offset }, (_, i) => (
                        <View
                            key={'blank' + i}
                            style={styles.cell}
                        />
                    ))}
                    {Array.from({ length: count }, (_, i) => (
                        <CalendarDay
                            key={i}
                            date={new Date(year, index, i + 1)}
                            formatter={fullDate}
                            today={props.today}
                            progress={props.progress}
                            onPlay={props.onPlay}
                        />
                    ))}
                </View>
            </View>
        </MenuScrollView>
    );
}
