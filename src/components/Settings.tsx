import { useState } from 'react';
import { languageNames, languages } from '@/translations';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Preferences } from '@/hooks/usePreferences';
import { useAppearance } from '@/theme';
import { settingsStyles } from './settingsStyles';
import { Difficulty } from '@/interfaces/game';

interface Props {
    preferences: Preferences;
    update: (change: Partial<Preferences>) => void;
}
export function Settings({ preferences, update }: Props) {
    const { t, colors } = useAppearance();
    const [open, setOpen] = useState(false);
    const styles = settingsStyles(colors);
    function group<K extends keyof Omit<Preferences, 'language'>>(
        key: K,
        title: string,
        values: Preferences[K][],
        labels: string[],
    ) {
        return (
            <View style={styles.group}>
                <Text style={styles.label}>{title}</Text>
                <View style={styles.options}>
                    {values.map((value, index) => {
                        const selected = preferences[key] === value;
                        return (
                            <Pressable
                                key={String(value)}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: selected }}
                                onPress={() => {
                                    setOpen(false);
                                    update({ [key]: value });
                                }}
                                style={[
                                    styles.option,
                                    selected && styles.selected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.text,
                                        selected && styles.active,
                                    ]}
                                >
                                    {labels[index]}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>
        );
    }
    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.content}>
                <Text
                    accessibilityRole="header"
                    style={styles.heading}
                >
                    {t.settings}
                </Text>
                <View style={styles.group}>
                    <Text style={styles.label}>{t.language}</Text>
                    <View style={styles.dropdown}>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityState={{ expanded: open }}
                            accessibilityLabel={
                                t.language +
                                ', ' +
                                languageNames[preferences.language]
                            }
                            onPress={() => setOpen(!open)}
                            style={styles.row}
                        >
                            <Text style={styles.text}>
                                {languageNames[preferences.language]}
                            </Text>
                            <Text style={styles.text}>{open ? '▴' : '▾'}</Text>
                        </Pressable>
                        {open &&
                            languages.map((code) => {
                                const selected = preferences.language === code;
                                return (
                                    <Pressable
                                        key={code}
                                        accessibilityRole="radio"
                                        accessibilityState={{
                                            checked: selected,
                                        }}
                                        accessibilityLabel={languageNames[code]}
                                        onPress={() => {
                                            update({ language: code });
                                            setOpen(false);
                                        }}
                                        style={[styles.row, styles.item]}
                                    >
                                        <Text style={styles.text}>
                                            {languageNames[code]}
                                        </Text>
                                        {selected && (
                                            <Text style={styles.text}>✓</Text>
                                        )}
                                    </Pressable>
                                );
                            })}
                    </View>
                </View>
                {group(
                    'theme',
                    t.theme,
                    ['system', 'light', 'dark'],
                    [t.system, t.light, t.dark],
                )}
                {group(
                    'difficulty',
                    t.defaultDifficulty,
                    [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD],
                    t.levels,
                )}
                {group('showMoves', t.showMoves, [true, false], [t.on, t.off])}
            </View>
        </ScrollView>
    );
}
