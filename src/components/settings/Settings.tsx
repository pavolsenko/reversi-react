import { useState } from 'react';
import { Text, View } from 'react-native';

import { MenuScrollView } from '@/components/navigation/MenuScrollView';
import { LanguageDropdown } from '@/components/settings/LanguageDropdown';
import { SettingGroup } from '@/components/settings/SettingGroup';
import { Preferences } from '@/helpers/preferences';
import { useAppearance } from '@/theme';
import { Difficulty } from '@/interfaces/game';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingsProps {
    preferences: Preferences;
    update: (change: Partial<Preferences>) => void;
}

export function Settings(props: SettingsProps) {
    const { t, colors } = useAppearance();
    const [open, setOpen] = useState(false);

    const styles = settingsStyles(colors);

    function update(change: Partial<Preferences>) {
        setOpen(false);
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
                <LanguageDropdown
                    open={open}
                    language={props.preferences.language}
                    onToggle={() => setOpen(!open)}
                    onSelect={(language) => update({ language })}
                />
                <SettingGroup
                    title={t.theme}
                    value={props.preferences.theme}
                    values={['system', 'light', 'dark']}
                    labels={[t.system, t.light, t.dark]}
                    onSelect={(theme) => update({ theme })}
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
