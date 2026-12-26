import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface DiceIconProps {
    color: string;
    size: number;
}

export function DiceIcon(props: DiceIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M7 3H17Q21 3 21 7V17Q21 21 17 21H7Q3 21 3 17V7Q3 3 7 3Z M7.5 7.5H7.7M16.3 7.5H16.5M12 12H12.2M7.5 16.5H7.7M16.3 16.5H16.5"
        />
    );
}
