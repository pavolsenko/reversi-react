import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface MultiplayerIconProps {
    size: number;
    color: string;
}

export function MultiplayerIcon(props: MultiplayerIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M8 4A3 3 0 1 0 8 10A3 3 0 1 0 8 4 M2 20V17Q2 13 8 13Q14 13 14 17V20Z M16 4A3 3 0 0 1 16 10 M17 13Q22 13 22 17V20H18"
        />
    );
}
