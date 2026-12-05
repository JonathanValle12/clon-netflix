import { Media } from "./media";

export interface User {
    email: string;
    name: string;
}

export interface Profile {
    id: string;
    name: string;
    avatarId: string;
    myList: Media[];
}

export type ProfileInput = Pick<Profile, "name" | "avatarId">;