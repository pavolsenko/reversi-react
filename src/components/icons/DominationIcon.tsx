import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface DominationIconProps {
    size: number;
    color: string;
}

export function DominationIcon(props: DominationIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3 M12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8 M12 1V5 M12 19V23 M1 12H5 M19 12H23"
        />
    );
}
