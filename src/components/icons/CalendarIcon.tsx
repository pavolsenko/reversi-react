import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface CalendarIconProps {
    color: string;
    size: number;
    finished?: boolean;
}

export function CalendarIcon(props: CalendarIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path={
                'M3 5H21V21H3Z M7 3V7 M17 3V7 M3 10H21' +
                (props.finished ? ' M8 15L11 18L16 13' : '')
            }
        />
    );
}
