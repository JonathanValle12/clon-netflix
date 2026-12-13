"use client"

import { MdAdd, MdCheck } from "react-icons/md";
import type { Media } from "@/types/media"
import { useIsInMyList, useProfileStore } from "@/store/profile-store";

interface MyListButtonProps {
    media: Media;
}

export function MyListButton({ media }: MyListButtonProps) {
    const inList = useIsInMyList(media);
    const toggleMyList = useProfileStore((state) => state.toggleMyList);

    return (
        <button
            type="button"
            className="icon-btn"
            onClick={() => toggleMyList(media)}
            aria-label={inList ? "Quitar de Mi lista" : "Añadir a Mi lista"}
            title={inList ? "Quitar de Mi lista" : "Añadir a Mi lista"}>

            {inList ? <MdCheck /> : <MdAdd />}
        </button>
    )
}