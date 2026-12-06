"use client"

import { ReactNode, useRef } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import styles from "@/styles/media/MediaRow.module.css";

export function RowSlider({ children }: { children: ReactNode }) {
    const trackRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 1 | -1) => {
        const track = trackRef.current;
        if (track) track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: "smooth" });
    };

    return (
        <div className={styles.slider}>
            <button type="button" className={`${styles.arrow} ${styles.left}`} onClick={() => scroll(-1)} aria-label="Anterior">
                <MdChevronLeft />
            </button>
            <div ref={trackRef} className={styles.track}>
                {children}
            </div>
            <button type="button" className={`${styles.arrow} ${styles.right}`} onClick={() => scroll(1)} aria-label="Siguiente">
                <MdChevronRight />
            </button>
        </div>
    )
}