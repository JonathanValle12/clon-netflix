import { TMDB } from "../config";

export type PosterSize = "w185" | "w342" | "w500";
export type BackdropSize = "w300" | "w780" | "w1280" | "original";
export type ProfileSize = "w185";

type ImageSize = PosterSize | BackdropSize | ProfileSize;

export function getImageUrl(path: string | null, size: ImageSize): string | null {
    return path ? `${TMDB.imageUrl}/${size}${path}` : null;
}