import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface PhoneIconProps {
    size: number;
    color: string;
}

export function PhoneIcon(props: PhoneIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2Z M10 5H14 M11 19H13"
        />
    );
}
