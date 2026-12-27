import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface WifiIconProps {
    size: number;
    color: string;
}

export function WifiIcon(props: WifiIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M2 8Q12 -1 22 8 M5 12Q12 5 19 12 M8 16Q12 12 16 16 M12 20h.01"
        />
    );
}
