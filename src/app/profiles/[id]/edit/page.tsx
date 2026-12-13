"use client"

import { ProfileForm } from "@/components/profiles/ProfileForm";
import { ROUTES } from "@/lib/config";
import { useIsMainProfile, useProfileStore } from "@/store/profile-store";
import { visibleForProfile } from "@/lib/kids";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation"

export default function EditProfilePage() {
    const router = useRouter();
    const { id } = useParams<{ id: string}>();
    const profile = useProfileStore((state) => state.profiles.find((p) => p.id === id));
    const updateProfile = useProfileStore((state) => state.updateProfile);
    const removeProfile = useProfileStore((state) => state.removeProfile);
    const clearHistory = useProfileStore((state) => state.clearHistory);
    const isMain = useIsMainProfile(id);

    const goBack = () => router.push(ROUTES.profiles);

    if (!profile) {
        return (
            <div className="page empty-state">
                <p>Este perfil no existe.</p>
                <Link href={ROUTES.profiles} className="btn btn-light" style={{ marginTop: 16}}>Volver a perfiles</Link>
            </div>
        );
    }

    return (
        <ProfileForm 
            title="Editar perfil" 
            initialValues={profile}
            canBeKids={!isMain}
            history={visibleForProfile(profile.history, profile.kids)}
            showAccount
            onSubmit={(values) => { 
                updateProfile(profile.id, values); 
                goBack()}}
            onCancel={goBack}
            onDelete={() => {
                removeProfile(profile.id)
                goBack();
            }}
            onClearHistory={() => clearHistory(profile.id)}/>
    )
}
