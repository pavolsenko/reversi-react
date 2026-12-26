import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface ReimaginedIconProps {
    color: string;
    size: number;
}

export function ReimaginedIcon(props: ReimaginedIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M12 2L22 12L12 22L2 12Z M7 7L17 17M17 7L7 17"
        />
    );
}
