"use client"

import { useTrailerStore } from "@/store/trailer-store";
import { Media } from "@/types/media"
import { FaPlay } from "react-icons/fa";

interface PlayButtonProps {
    media: Media;
    trailerKey?: string | null;
    variant?: "full" | "icon";
}

export function PlayButton({ media, trailerKey, variant = "full" }: PlayButtonProps) {
    const openTrailer = useTrailerStore((state) => state.open);
    const handleClick = () => openTrailer(media, trailerKey);

    if (variant === "icon") {
        return (
            <button type="button" className="icon-btn icon-btn-light" onClick={handleClick} aria-label={`Ver tráiler de ${media.title}`}>
                <FaPlay size={12} />
            </button>
        );
    }

    return (
        <button type="button" className="btn btn-light" onClick={handleClick}>
            <FaPlay /> Reproducir
        </button>
    )
}