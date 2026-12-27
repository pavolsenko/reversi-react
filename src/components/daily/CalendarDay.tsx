import { Pressable, Text, View } from 'react-native';

import { CheckIcon } from '@/components/icons/CheckIcon';
import { dailyCode } from '@/helpers/daily';
import { Progress } from '@/hooks/useDaily';
import { useAppearance } from '@/theme';

import { dailyChallengesStyles } from '@/components/daily/dailyChallengesStyles';

interface CalendarDayProps {
    date: Date;
    formatter: Intl.DateTimeFormat;
    today: string;
    progress: Progress | null;
    onPlay: (code: string) => void;
}

export function CalendarDay(props: CalendarDayProps) {
    const { colors, t, language } = useAppearance();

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
                        {props.date.getDate().toLocaleString(language)}
                    </Text>
                )}
            </View>
        </Pressable>
    );
}
