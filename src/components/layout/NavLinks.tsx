"use client"

import { ROUTES } from "@/lib/config"
import { usePathname } from "next/navigation";
import styles from "@/styles/layout/Navbar.module.css";
import Link from "next/link";
import { cn } from "@/lib/utils";

const LINKS = [
    { href: ROUTES.browse, label: "Inicio" },
    { href: ROUTES.series, label: "Series" },
    { href: ROUTES.movies, label: "Películas" },
    { href: ROUTES.latest, label: "Novedades más vistas" },
    { href: ROUTES.myList, label: "Mi lista" },
    { href: ROUTES.languages, label: "Explorar por idiomas" }
];

export function NavLinks() {
    const pathname = usePathname();

    return (
        <nav className={styles.links}>
            {LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={cn(styles.link, pathname === link.href && styles.active)}>
                    {link.label}
                </Link>
            ))}
        </nav>
    )
}
