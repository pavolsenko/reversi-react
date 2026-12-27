import { Pressable, Text, View } from 'react-native';

import { FinishType, FinishTypeValue } from '@/constants/navigation';
import { BoardGrain } from '@/components/grid/BoardGrain';
import { boards, pieces } from '@/components/grid/finishes';
import { materials, discDesigns, Preferences } from '@/helpers/preferences';
import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface FinishPickerProps {
    kind: FinishTypeValue;
    update: (change: Partial<Preferences>) => void;
}

export function FinishPicker(props: FinishPickerProps) {
    const { t, colors, material, discs } = useAppearance();

    const styles = settingsStyles(colors);
    const isBoard = props.kind === FinishType.MATERIAL;
    const title = isBoard ? t.boardMaterial : t.discDesign;
    const labels = isBoard ? t.materialNames : t.discNames;
    const options = isBoard ? materials : discDesigns;

    function select(index: number) {
        props.update(
            isBoard
                ? { material: materials[index] }
                : { discs: discDesigns[index] },
        );
    }

    return (
        <View style={styles.group}>
            <Text style={styles.label}>{title}</Text>
            <View
                accessibilityRole="radiogroup"
                accessibilityLabel={title}
                style={styles.samples}
            >
                {options.map((option, index) => {
                    const selected = option === (isBoard ? material : discs);
                    const surface = isBoard ? materials[index] : material;
                    const pair = pieces[isBoard ? discs : discDesigns[index]];

                    return (
                        <Pressable
                            key={option}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: selected }}
                            accessibilityLabel={labels[index]}
                            onPress={() => select(index)}
                            style={[styles.tile, selected && styles.selected]}
                        >
                            <View style={[styles.sample, boards[surface].cell]}>
                                <BoardGrain material={surface} />
                                <View style={[styles.piece, pair.white]} />
                                <View style={[styles.piece, pair.black]} />
                            </View>
                            <Text
                                style={[
                                    styles.caption,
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
