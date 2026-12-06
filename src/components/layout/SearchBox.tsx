"use client"

import { useRef, useState } from "react"
import styles from "@/styles/layout/Navbar.module.css";
import { cn } from "@/lib/utils";
import { IoCloseOutline, IoSearchOutline } from "react-icons/io5";

export function SearchBox() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const handleOpen = () => {
        setOpen(true);
        inputRef.current?.focus();
    };

    const handleClear = () => {
        setQuery("");
        inputRef.current?.focus();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Escape") return;
        setQuery("");
        setOpen(false);
        inputRef.current?.blur();
    };

    return (
        <div className={cn(styles.search, open && styles.searchOpen)}>
            <button type="button" className={styles.iconButton} onClick={handleOpen} aria-label="Buscar">
                <IoSearchOutline />
            </button>
            <input 
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => !query && setOpen(false)}
                placeholder="Títulos, personas, géneros"
                aria-label="Buscar títulos"
                tabIndex={open ? 0 : -1}/>

            {open && query && (
                <button type="button" className={styles.iconButton} onClick={handleClear} aria-label="Borrar búsqueda">
                    <IoCloseOutline />
                </button>
            )}
        </div>
    )
}