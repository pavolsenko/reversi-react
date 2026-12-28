import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface TrashIconProps {
    color: string;
}

export function TrashIcon(props: TrashIconProps) {
    return (
        <OutlineIcon
            size={18}
            color={props.color}
            path="M3 6H21M9 6V3H15V6M5 6L6 21H18L19 6M10 10V17M14 10V17"
        />
    );
}
