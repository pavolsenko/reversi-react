import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface HomeIconProps {
    color: string;
    size: number;
}

export function HomeIcon(props: HomeIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M3 10L12 3L21 10V21H15V14H9V21H3Z"
        />
    );
}
