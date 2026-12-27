import { ArrowDirection, ArrowDirectionValue } from '@/constants/navigation';
import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface ChevronIconProps {
    color: string;
    direction: ArrowDirectionValue;
}

export function ChevronIcon(props: ChevronIconProps) {
    return (
        <OutlineIcon
            size={24}
            color={props.color}
            path={
                props.direction === ArrowDirection.LEFT
                    ? 'M15 6L9 12L15 18'
                    : 'M9 6L15 12L9 18'
            }
        />
    );
}
