import { Pressable, Text, View } from 'react-native';

import { CheckIcon } from '@/components/icons/CheckIcon';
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

interface CalendarDayProps {
    date: Date;
    formatter: Intl.DateTimeFormat;
    today: string;
    progress: Progress | null;
    onPlay: (code: string) => void;
}

function CalendarDay(props: CalendarDayProps) {
    const { colors, t } = useAppearance();

    const styles = dailyChallengesStyles(colors);
    const code = dailyCode(props.date);
    const future = code > props.today;
    const current = code === props.today;
    const finished = props.progress?.[code]?.finished;
    const disabled = future || !props.progress;
    const label =
        props.formatter.format(props.date) +
        (finished ? ', ' + t.finished : '');

    return (
        <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => props.onPlay(code)}
            accessibilityLabel={label}
            accessibilityState={{ disabled, selected: current }}
            style={styles.cell}
        >
            <View
                style={[
                    styles.tile,
                    future && styles.future,
                    current && styles.today,
                ]}
            >
                {finished ? (
                    <CheckIcon
                        color={current ? colors.onAccent : colors.accent}
                    />
                ) : (
                    <Text style={[styles.number, current && styles.active]}>
                        {props.date.getDate()}
                    </Text>
                )}
            </View>
        </Pressable>
    );
}

export function DailyChallenges(props: DailyChallengesProps) {
    const { colors, t, language } = useAppearance();

    const month = props.month;
    const styles = dailyChallengesStyles(colors);
    const year = month.getFullYear();
    const index = month.getMonth();
    const offset = (new Date(year, index, 1).getDay() + 6) % 7;
    const count = new Date(year, index + 1, 0).getDate();
    const heading = new Intl.DateTimeFormat(language, {
        month: 'long',
        year: 'numeric',
    });
    const weekday = new Intl.DateTimeFormat(language, { weekday: 'short' });
    const fullDate = new Intl.DateTimeFormat(language, { dateStyle: 'full' });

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
                    direction={direction < 0 ? 'left' : 'right'}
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
                    {Array.from({ length: 7 }, (_, i) => (
                        <Text
                            key={i}
                            style={styles.weekday}
                        >
                            {weekday.format(new Date(2024, 0, 1 + i))}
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
