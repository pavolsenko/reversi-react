import { OutlineIcon } from '@/components/icons/OutlineIcon';

interface SettingsIconProps {
    color: string;
    size: number;
}

export function SettingsIcon(props: SettingsIconProps) {
    return (
        <OutlineIcon
            size={props.size}
            color={props.color}
            path="M19.19 9.53L21.85 10.26L21.85 13.74L19.19 14.47L18.83 15.33L20.19 17.74L17.74 20.19L15.33 18.83L14.47 19.19L13.74 21.85L10.26 21.85L9.53 19.19L8.67 18.83L6.26 20.19L3.81 17.74L5.17 15.33L4.81 14.47L2.15 13.74L2.15 10.26L4.81 9.53L5.17 8.67L3.81 6.26L6.26 3.81L8.67 5.17L9.53 4.81L10.26 2.15L13.74 2.15L14.47 4.81L15.33 5.17L17.74 3.81L20.19 6.26L18.83 8.67ZM15.2 12a3.2 3.2 0 1 1-6.4 0a3.2 3.2 0 1 1 6.4 0Z"
        />
    );
}
