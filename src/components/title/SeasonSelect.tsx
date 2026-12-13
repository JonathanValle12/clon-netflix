"use client"

import { useClickOutside } from "@/hooks/use-click-outside";
import { Season } from "@/types/media"
import { useCallback, useRef, useState } from "react";
import styles from "@/styles/title/SeasonSelect.module.css";
import { MdArrowDropDown } from "react-icons/md";
import { cn, plural } from "@/lib/utils";

interface SeasonSelectProps {
    seasons: Season[];
    value: number;
    onChange: (seasonNumber: number) => void;
}

export function SeasonSelect({ seasons, value, onChange }: SeasonSelectProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const close = useCallback(() => setOpen(false), []);
    useClickOutside(ref, close, open);

    const current = seasons.find((season) => season.number === value) ?? seasons[0];

    const select = (seasonNumber: number) => {
        close();
        if (seasonNumber !== value) onChange(seasonNumber);
    };

    return (
        <div className={styles.select} ref={ref}>
            <button
                type="button"
                className={styles.trigger}
                onClick={() => setOpen(!open)}
                aria-haspopup="listbox"
                aria-expanded={open}>
                    {current.name}
                    <MdArrowDropDown className={cn(styles.caret, open && styles.caretOpen)}/>
            </button>

            {open && (
                <ul className={styles.menu} role="listbox">
                    {seasons.map((season) => (
                        <li key={season.id}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={season.number === value}
                                className={cn(styles.option, season.number === value && styles.active)}
                                onClick={() => select(season.number)}>

                                    {season.name}
                                    <span>({plural(season.episodeCount, "episodio")})</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}