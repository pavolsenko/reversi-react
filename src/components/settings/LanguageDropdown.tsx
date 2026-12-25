import { Pressable, Text, View } from 'react-native';

import { SettingOption } from '@/components/settings/SettingOption';
import { Language, languageNames, languages } from '@/translations';
import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface LanguageDropdownProps {
    open: boolean;
    language: Language | 'system';
    onToggle: () => void;
    onSelect: (language: Language | 'system') => void;
}

export function LanguageDropdown(props: LanguageDropdownProps) {
    const { t, colors } = useAppearance();

    const styles = settingsStyles(colors);

    const label =
        props.language === 'system' ? t.system : languageNames[props.language];

    return (
        <View style={styles.group}>
            <Text style={styles.label}>{t.language}</Text>
            <View style={styles.dropdown}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: props.open }}
                    accessibilityLabel={t.language + ', ' + label}
                    onPress={props.onToggle}
                    style={styles.row}
                >
                    <Text style={styles.text}>{label}</Text>
                    <Text style={styles.text}>{props.open ? '▴' : '▾'}</Text>
                </Pressable>
                {props.open && (
                    <SettingOption
                        dropdown
                        label={t.system}
                        selected={props.language === 'system'}
                        onPress={() => props.onSelect('system')}
                    />
                )}
                {props.open &&
                    languages.map((code) => (
                        <SettingOption
                            key={code}
                            dropdown
                            label={languageNames[code]}
                            selected={props.language === code}
                            onPress={() => props.onSelect(code)}
                        />
                    ))}
            </View>
        </View>
    );
}
