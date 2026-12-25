import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface RestartIconProps {
    color: string;
    size: number;
}

export function RestartIcon(props: RestartIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M20 4V10H14 M20 10A8.3 8.3 0 1 0 19.5 16"
        />
    );
}
