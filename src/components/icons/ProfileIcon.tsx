import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface ProfileIconProps {
    color: string;
    size: number;
}

export function ProfileIcon(props: ProfileIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z"
        />
    );
}
