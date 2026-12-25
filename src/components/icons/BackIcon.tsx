import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface BackIconProps {
    color: string;
    size: number;
}

export function BackIcon(props: BackIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M20 12H4 M11 5L4 12L11 19"
        />
    );
}
