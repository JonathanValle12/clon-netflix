import { Media } from "./media";

export interface User {
    email: string;
    name: string;
}

export type CardSize = "small" | "medium" | "large";

export interface ProfileSettings {
    pin: string | null;
    autoplay: boolean;
    cardSize: CardSize;
    reduceMotion: boolean;
    saveHistory: boolean;
    kids: boolean;
}

export interface Profile extends ProfileSettings {
    id: string;
    name: string;
    avatarId: string;
    myList: Media[];
    history: Media[];
}

export type ProfileInput = Pick<Profile, "name" | "avatarId"> & ProfileSettings;