"use client"

import { useClickOutside } from "@/hooks/use-click-outside";
import { useCallback, useRef, useState } from "react";
import styles from "@/styles/catalog/CatalogHeader.module.css";
import { MdArrowDropDown } from "react-icons/md";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface GenreMenuProps {
    basePath: string;
    genres: { id: number; name: string }[];
    currentId: number | null;
}

export function GenreMenu({ basePath, genres, currentId }: GenreMenuProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const close = useCallback(() => setOpen(false), []);
    useClickOutside(ref, close, open);

    return (
        <div className={styles.menu} ref={ref}>
            <button type="button" className={styles.trigger} onClick={() => setOpen(!open)} aria-expanded={open}>
                Géneros
                <MdArrowDropDown className={cn(styles.caret, open && styles.caretOpen)} />
            </button>

            {open && (
                <ul className={styles.dropdown}>
                    {genres.map((genre) => (
                        <li key={genre.id}>
                            <Link
                                href={`${basePath}?genre=${genre.id}`}
                                onClick={close}
                                className={cn(styles.option, genre.id === currentId && styles.active)}>
                                {genre.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}