import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface ReverseIconProps {
    size: number;
    color: string;
}

export function ReverseIcon(props: ReverseIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M3 9Q5 3 12 3Q19 3 21 9M16 9H21V4 M21 15Q19 21 12 21Q5 21 3 15M8 15H3V20"
        />
    );
}
