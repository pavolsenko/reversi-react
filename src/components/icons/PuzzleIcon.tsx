import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface PuzzleIconProps {
    size: number;
    color: string;
}

export function PuzzleIcon(props: PuzzleIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M3 4H9A3 3 0 1 1 15 4H20V10A3 3 0 1 1 20 16V21H14A3 3 0 1 0 8 21H3V15A3 3 0 1 0 3 9Z"
        />
    );
}
