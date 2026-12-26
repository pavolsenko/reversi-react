import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface TerritoryIconProps {
    size: number;
    color: string;
}

export function TerritoryIcon(props: TerritoryIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M3 3H21V21H3Z M3 9H21 M3 15H21 M9 3V21 M15 3V21 M5 6H7 M17 18H19"
        />
    );
}
