import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface ClassicIconProps {
    color: string;
    size: number;
}

export function ClassicIcon(props: ClassicIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3Z M9 3V21M15 3V21M3 9H21M3 15H21"
        />
    );
}
