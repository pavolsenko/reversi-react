import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface EnduranceIconProps {
    size: number;
    color: string;
}

export function EnduranceIcon(props: EnduranceIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M6 3H18V9Q18 15 12 15Q6 15 6 9Z M6 5H2Q2 12 7 12 M18 5H22Q22 12 17 12 M12 15V21 M7 21H17"
        />
    );
}
