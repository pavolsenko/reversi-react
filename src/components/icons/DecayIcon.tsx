import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface DecayIconProps {
    size: number;
    color: string;
}

export function DecayIcon(props: DecayIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M3 3H12V8H16V13H21V21H3Z M16 3H17 M20 8H21 M21 2H22"
        />
    );
}
