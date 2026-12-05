export interface Avatar {
    id: string;
    src: string;
}

export const AVATARS: Avatar[] = [
    { id: "red", src: "/avatars/red.svg" },
    { id: "blue", src: "/avatars/blue.svg" },
    { id: "green", src: "/avatars/green.svg" },
    { id: "yellow", src: "/avatars/yellow.svg" },
    { id: "purple", src: "/avatars/purple.svg" },
    { id: "teal", src: "/avatars/teal.svg" }
];

export const DEFAULT_AVATAR_ID = AVATARS[0].id;

export function getAvatarSrc(avatarId: string): string {
    return (AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0]).src;
}