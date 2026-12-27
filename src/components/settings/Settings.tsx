import { useState } from 'react';
import { Text, View } from 'react-native';

import { MenuScrollView } from '@/components/navigation/MenuScrollView';
import { SettingDropdown } from '@/components/settings/SettingDropdown';
import { SettingGroup } from '@/components/settings/SettingGroup';
import { FinishPicker } from '@/components/settings/FinishPicker';
import { colorThemes, Preferences } from '@/helpers/preferences';
import { languages, languageNames } from '@/translations';
import { themes, useAppearance } from '@/theme';
import { Difficulty } from '@/interfaces/game';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingsProps {
    preferences: Preferences;
    update: (change: Partial<Preferences>) => void;
}

export function Settings(props: SettingsProps) {
    const { t, colors, mode } = useAppearance();
    const [open, setOpen] = useState<'language' | 'color' | null>(null);

    const styles = settingsStyles(colors);

    function update(change: Partial<Preferences>) {
        setOpen(null);
        props.update(change);
    }

    return (
        <MenuScrollView contentContainerStyle={styles.page}>
            <View style={styles.content}>
                <Text
                    accessibilityRole="header"
                    style={styles.heading}
                >
                    {t.settings}
                </Text>
                <SettingDropdown
                    title={t.language}
                    open={open === 'language'}
                    value={props.preferences.language}
                    values={['system', ...languages] as const}
                    labels={[
                        t.system,
                        ...languages.map((code) => languageNames[code]),
                    ]}
                    onToggle={() =>
                        setOpen(open === 'language' ? null : 'language')
                    }
                    onSelect={(language) => update({ language })}
                />
                <SettingGroup
                    title={t.theme}
                    value={props.preferences.theme}
                    values={['system', 'light', 'dark']}
                    labels={[t.system, t.light, t.dark]}
                    onSelect={(theme) => update({ theme })}
                />
                <SettingDropdown
                    open={open === 'color'}
                    onToggle={() => setOpen(open === 'color' ? null : 'color')}
                    swatches={colorThemes.map(
                        (code) => themes[code][mode].accent,
                    )}
                    title={t.colorTheme}
                    value={props.preferences.colorTheme}
                    values={colorThemes}
                    labels={t.themeNames}
                    onSelect={(colorTheme) => update({ colorTheme })}
                />
                <FinishPicker
                    kind="material"
                    update={update}
                />
                <FinishPicker
                    kind="discs"
                    update={update}
                />
                <SettingGroup
                    title={t.reducedMotion}
                    value={props.preferences.reducedMotion}
                    values={[true, false]}
                    labels={[t.on, t.off]}
                    onSelect={(reducedMotion) => update({ reducedMotion })}
                />
                <SettingGroup
                    title={t.defaultDifficulty}
                    value={props.preferences.difficulty}
                    values={[
                        Difficulty.EASY,
                        Difficulty.MEDIUM,
                        Difficulty.HARD,
                    ]}
                    labels={t.levels}
                    onSelect={(difficulty) => update({ difficulty })}
                />
                <SettingGroup
                    title={t.showMoves}
                    value={props.preferences.showMoves}
                    values={[true, false]}
                    labels={[t.on, t.off]}
                    onSelect={(showMoves) => update({ showMoves })}
                />
                <SettingGroup
                    title={t.showLastMove}
                    value={props.preferences.showLastMove}
                    values={[true, false]}
                    labels={[t.on, t.off]}
                    onSelect={(showLastMove) => update({ showLastMove })}
                />
            </View>
        </MenuScrollView>
    );
}
