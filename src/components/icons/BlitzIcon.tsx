import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface BlitzIconProps {
    size: number;
    color: string;
}

export function BlitzIcon(props: BlitzIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M9 2H15M12 2V5M18 7L20 5 M12 5A8 8 0 1 0 12 21A8 8 0 1 0 12 5 M12 9V13L15 15"
        />
    );
}
