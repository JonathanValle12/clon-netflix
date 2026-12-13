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
import { useActiveProfile } from "@/store/profile-store";
import { KidsWordmark } from "../ui/KidsWordmark";

export function Navbar() {
    const scrolled = useScrolled();
    const kids = useActiveProfile()?.kids ?? false;

    return (
        <header className={cn(styles.navbar, scrolled && styles.solid)}>
            <div className={styles.left}>
                <Logo href={ROUTES.browse} />
                {kids && <KidsWordmark className={styles.kidsWordmark} />}
                <NavLinks />
            </div>
            <div className={styles.right}>
                <Suspense fallback={<SearchBoxFallback />}>
                    <SearchBox />
                </Suspense>
                <ProfileMenu />
            </div>
            {kids && <span className={styles.kidsStrip} aria-hidden="true" />}
        </header>
    )
}
