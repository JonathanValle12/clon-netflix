import { MdEdit, MdLock } from "react-icons/md";
import type { Profile } from "@/types/user";
import { ProfileAvatar } from "./ProfileAvatar";
import { KidsWordmark } from "../ui/KidsWordmark";
import styles from "@/styles/profiles/Profiles.module.css";

interface ProfileCardProps {
    profile: Profile;
    managing: boolean;
    onClick: (profile: Profile) => void;
}

export function ProfileCard({ profile, managing, onClick}: ProfileCardProps) {
    return (
        <button type="button" className={styles.card} onClick={() => onClick(profile)}>
            <div className={styles.cardAvatar}>
                <ProfileAvatar avatarId={profile.avatarId} kids={profile.kids} size={140} alt={profile.name} />
                {managing && (
                    <span className={styles.editOverlay}>
                        <MdEdit />
                    </span>
                )}
            </div>
            {profile.kids && <KidsWordmark className={styles.kidsWordmark} />}
            <span className={styles.cardName}>{profile.name}</span>
            {profile.pin && <MdLock className={styles.lockIcon} aria-label="Perfil con PIN" />}
        </button>
    )
}
