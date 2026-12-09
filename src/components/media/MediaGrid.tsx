import { mediaKey } from "@/lib/utils";
import { Media } from "@/types/media";
import { MediaCard } from "./MediaCard";
import styles from "@/styles/media/MediaGrid.module.css";

export function MediaGrid({ items }: { items: Media[] }) {
    return (
        <div className={styles.grid}>
            {items.map((media) => (
                <div key={mediaKey(media)}>
                    <MediaCard media={media}/>
                </div>
            ))}
        </div>
    )
}