import { AVATARS } from "@/lib/avatars";
import { cn } from "@/lib/utils";
import { ProfileAvatar } from "./ProfileAvatar";
import styles from "@/styles/profiles/Profiles.module.css";

interface AvatarPickerProps {
    value: string;
    onChange: (avatarId: string) => void;
}

export function AvatarPicker({ value, onChange }: AvatarPickerProps) {
    return (
        <div className={styles.avatarGrid} role="radiogroup" aria-label="Elige un avatar">
            {AVATARS.map((avatar) => (
                <button 
                    key={avatar.id} 
                    type="button" 
                    role="radio" 
                    aria-checked={value === avatar.id} 
                    aria-label={`Avatar ${avatar.id}`} 
                    className={cn(styles.avatarOption, value === avatar.id && styles.avatarSelected)} 
                    onClick={() => onChange(avatar.id)}>

                    <ProfileAvatar avatarId={avatar.id} size={72} />
                </button>
            ))}
        </div>
    )
}