import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface UndoIconProps {
    color: string;
    size: number;
}

export function UndoIcon(props: UndoIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M9 4L3 10L9 16 M3 10H14A7 7 0 0 1 21 17V20"
        />
    );
}
