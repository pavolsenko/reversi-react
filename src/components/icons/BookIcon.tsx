import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface BookIconProps {
    color: string;
}

export function BookIcon(props: BookIconProps) {
    return (
        <OutlineIcon
            size={32}
            color={props.color}
            path="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"
        />
    );
}
