"use client"

import { useEffect, useRef, useState } from "react"
import { IoCloseOutline, IoSearchOutline } from "react-icons/io5";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/config";
import styles from "@/styles/layout/Navbar.module.css";

const SEARCH_DELAY = 300;

// Rutas en las que se mantiene el texto del buscador
function keepSearch(pathname: string) {
    return pathname === ROUTES.search || pathname.startsWith("/title/");
}

export function SearchBox() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const onSearchPage = pathname === ROUTES.search;

    const [query, setQuery] = useState(() => (onSearchPage ? searchParams.get("q") ?? "" : ""));
    const [open, setOpen] = useState(onSearchPage);
    const [prevPath, setPrevPath] = useState(pathname);
    const inputRef = useRef<HTMLInputElement>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const returnToRef = useRef<string>(ROUTES.browse);

    useEffect(() => {
        if (!open) inputRef.current?.blur();
    }, [open]);

    if (pathname !== prevPath) {
        setPrevPath(pathname);
        if (!keepSearch(pathname)) {
            setQuery("");
            setOpen(false);
        }
    }

    const leaveSearch = () => {
        if (onSearchPage) router.replace(returnToRef.current);
    }

    const search = (value: string) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const term = value.trim();
        if (!term) {
            leaveSearch();
            return;
        }

        const url = `${ROUTES.search}?q=${encodeURIComponent(term)}`;
        if (onSearchPage) {
            // En la página de búsqueda solo se cambia la URL, sin navegar
            window.history.replaceState(null, "", url);
        } else {
            // Página de origen, para volver a ella al vaciar la búsqueda
            returnToRef.current = pathname;
            router.push(url);
        }
      }, SEARCH_DELAY);  
    };

    const handleChange = (value: string) => {
        setQuery(value);
        search(value);
    };

    const handleOpen = () => {
        setOpen(true);
        inputRef.current?.focus();
    };

    const handleClear = () => {
        handleChange("");
        inputRef.current?.focus();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Escape") return;
        clearTimeout(timerRef.current);
        setQuery("");
        setOpen(false);
        inputRef.current?.blur();
        leaveSearch();
    };

    return (
        <div className={cn(styles.search, open && styles.searchOpen)}>
            <button type="button" className={styles.iconButton} onClick={handleOpen} aria-label="Buscar">
                <IoSearchOutline />
            </button>
            <input 
                ref={inputRef}
                value={query}
                onChange={(event) => handleChange(event.target.value)}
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

export function SearchBoxFallback() {
    return (
        <div className={styles.search}>
            <span className={styles.iconButton}>
                <IoSearchOutline />
            </span>
        </div>
    )
}