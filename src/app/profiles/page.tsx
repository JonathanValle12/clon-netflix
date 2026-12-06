"use client"

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"
import { MdAddCircle } from "react-icons/md";
import type { Profile } from "@/types/user";
import { useProfileStore } from "@/store/profile-store";
import { MAX_PROFILES, ROUTES } from "@/lib/config";
import { ProfileCard } from "@/components/profiles/ProfileCard";
import { PinPrompt } from "@/components/profiles/PinPrompt";
import styles from "@/styles/profiles/Profiles.module.css";

export default function ProfilesPage() {
    const router = useRouter();
    const profiles = useProfileStore((state) => state.profiles);
    const selectProfile = useProfileStore((state) => state.selectProfile);
    const [managing, setManaging] = useState(false);
    const [locked, setLocked] = useState<Profile | null>(null);

    const open = (profile: Profile) => {
        if (managing) {
            router.push(ROUTES.editProfile(profile.id));
            return;
        }
        selectProfile(profile.id);
        router.push(ROUTES.browse);
    }

    const handleProfileClick = (profile: Profile) => {
        if (profile.pin) setLocked(profile);
        else open(profile);
    };

    return (
        <main className={styles.screen}>
            <section className={styles.picker}>
            <h1>{managing ? "Administrar perfiles" : "¿Quién está viendo ahora?"}</h1>

            <div className={styles.grid}>
                {profiles.map((profile) => (
                    <ProfileCard key={profile.id} profile={profile} managing={managing} onClick={handleProfileClick} />
                ))}

                {profiles.length < MAX_PROFILES && (
                    <Link href={ROUTES.newProfile} className={styles.card}>
                        <span className={`${styles.cardAvatar} ${styles.addIcon}`}><MdAddCircle /></span>
                        <span className={styles.cardName}>Añadir perfil</span>
                    </Link>
                )}
            </div>

            <button type="button" className="btn btn-outline" onClick={() => setManaging((v) => !v)}>
                {managing ? "Listo" : "Administrar perfiles"}
            </button>
        </section>

        {locked && (
            <PinPrompt 
                profile={locked}
                onSuccess={() => {
                    setLocked(null);
                    open(locked);
                }}
                onCancel={() => setLocked(null)}/>
        )}
        
        </main>
    )
}