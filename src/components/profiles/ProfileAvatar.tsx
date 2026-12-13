import Image from "next/image";
import { getAvatarSrc, KIDS_AVATAR_SRC } from "@/lib/avatars";

interface ProfileAvatarProps {
    avatarId: string;
    size: number;
    kids?: boolean;
    alt?: string;
    className?: string;
}

export function ProfileAvatar({ avatarId, size, kids = false, alt = "", className }: ProfileAvatarProps) {
    return (
        <Image
            src={kids ? KIDS_AVATAR_SRC : getAvatarSrc(avatarId)}
            alt={alt}
            width={size}
            height={size}
            className={className}
            style={{ borderRadius: 4, height: "auto" }}
            loading="eager" />
    )
}
