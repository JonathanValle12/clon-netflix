"use client"

import { useScrolled } from "@/hooks/use-scrolled"
import { cn } from "@/lib/utils";
import styles from "@/styles/layout/Navbar.module.css";
import { Logo } from "../ui/Logo";
import { ROUTES } from "@/lib/config";
import { NavLinks } from "./NavLinks";
import { ProfileMenu } from "./ProfileMenu";
import { SearchBox } from "./SearchBox";

export function Navbar() {
    const scrolled = useScrolled();

    return (
        <header className={cn(styles.navbar, scrolled && styles.solid)}>
            <div className={styles.left}>
                <Logo href={ROUTES.browse} />
                <NavLinks />
            </div>
            <div className={styles.right}>
                <SearchBox />
                <ProfileMenu />
            </div>
        </header>
    )
}