"use client"

import { useClickOutside } from "@/hooks/use-click-outside";
import { ROUTES } from "@/lib/config";
import { useAuthStore } from "@/store/auth-store";
import { useActiveProfile, useProfileStore } from "@/store/profile-store";
import { Profile } from "@/types/user";
import { useCallback, useRef, useState } from "react";
import styles from "@/styles/layout/Navbar.module.css";
import { ProfileAvatar } from "../profiles/ProfileAvatar";
import { MdArrowDropDown, MdEdit, MdLogout } from "react-icons/md";
import Link from "next/link";
import { PinPrompt } from "../profiles/PinPrompt";
import { useEnterProfile } from "@/hooks/use-enter-profile";

export function ProfileMenu() {
    const activeProfile = useActiveProfile();
    const profiles = useProfileStore((state) => state.profiles);
    const enterProfile = useEnterProfile();
    const logout = useAuthStore((state) => state.logout);

    const [open, setOpen] = useState(false);
    const [locked, setLocked] = useState<Profile | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const closeMenu = useCallback(() => setOpen(false), []);
    useClickOutside(menuRef, closeMenu, open);

    if (!activeProfile) return null;

    const otherProfiles = profiles.filter((p) => p.id !== activeProfile.id);

    const switchTo = (profile: Profile) => {
        closeMenu();
        if (profile.pin) {
            setLocked(profile);
            return;
        }
        enterProfile(profile, { stay: true });
    };

    return (
        <div className={styles.profileMenu} ref={menuRef}>
                <button type="button" className={styles.profileTrigger} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menú de perfil">
                    <ProfileAvatar avatarId={activeProfile.avatarId} kids={activeProfile.kids} size={32} alt={activeProfile.name} />
                    <MdArrowDropDown className={open ? styles.caretOpen : undefined}/>
                </button>

                {open && (
                    <div className={styles.dropdown}>
                        {otherProfiles.map((profile) => (
                            <button key={profile.id} type="button" className={styles.dropdownItem} onClick={() => switchTo(profile)}>
                                <ProfileAvatar avatarId={profile.avatarId} kids={profile.kids} size={28} />
                                {profile.name}
                            </button>
                        ))}
                        <Link href={ROUTES.profiles} className={styles.dropdownItem} onClick={closeMenu}>
                            <MdEdit /> {activeProfile.kids ? "Cambiar de perfil" : "Administrar perfiles"}
                        </Link>
                        <hr />
                        <button type="button" className={styles.dropdownItem} onClick={logout}>
                            <MdLogout /> Cerrar sesión
                        </button>
                    </div>
                )}

                {locked && (
                    <PinPrompt 
                        profile={locked}
                        onSuccess={() => {
                            setLocked(null);
                            enterProfile(locked, { stay: true });
                        }}
                        onCancel={() => setLocked(null)}
                    />
                )}
        </div>
    )
}
