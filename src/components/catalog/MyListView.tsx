"use client"

import { useActiveProfile } from "@/store/profile-store"
import styles from "@/styles/catalog/Catalog.module.css";
import { MediaGrid } from "../media/MediaGrid";
import { MediaRow } from "../media/MediaRow";
import { visibleForProfile } from "@/lib/kids";

export function MyListView() {
    const profile = useActiveProfile();
    if (!profile) return null;

    const myList = visibleForProfile(profile.myList, profile.kids);
    const history = visibleForProfile(profile.history, profile.kids);

    return (
        <div className={styles.page}>
            <h1 className={styles.heading}>Mi lista</h1>

            {myList.length > 0 ? (
                <MediaGrid items={myList} />
            ) : (
                <p className={styles.empty}>Todavía no has añadido nada. Pulsa el botón + en cualquier película o serie para guardarla aquí.</p>
            )}

            {history.length > 0 && (
                <div className={styles.extra}>
                    <MediaRow title="Tráileres que has visto" items={history} />
                </div>
            )}
        </div>
    )
}
