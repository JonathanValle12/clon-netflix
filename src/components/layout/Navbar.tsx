"use client"

import { Suspense } from "react";
import { useScrolled } from "@/hooks/use-scrolled"
import { cn } from "@/lib/utils";
import { Logo } from "../ui/Logo";
import { ROUTES } from "@/lib/config";
import { NavLinks } from "./NavLinks";
import { ProfileMenu } from "./ProfileMenu";
import { SearchBox, SearchBoxFallback } from "./SearchBox";
import styles from "@/styles/layout/Navbar.module.css";

export function Navbar() {
    const scrolled = useScrolled();

    return (
        <header className={cn(styles.navbar, scrolled && styles.solid)}>
            <div className={styles.left}>
                <Logo href={ROUTES.browse} />
                <NavLinks />
            </div>
            <div className={styles.right}>
                <Suspense fallback={<SearchBoxFallback />}>
                    <SearchBox />
                </Suspense>
                <ProfileMenu />
            </div>
        </header>
    )
}