import Image from "next/image";
import { getAvatarSrc } from "@/lib/avatars";

interface ProfileAvatarProps {
    avatarId: string;
    size: number;
    alt?: string;
    className?: string;
}

export function ProfileAvatar({ avatarId, size, alt = "", className}: ProfileAvatarProps) {
    return (
        <Image 
            src={getAvatarSrc(avatarId)} 
            alt={alt} 
            width={size} 
            height={size} 
            className={className} 
            style={{ borderRadius: 4, height: "auto"}} 
            loading="eager" />
    )
}