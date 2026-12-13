"use client"

import { ProfileForm } from "@/components/profiles/ProfileForm"
import { ROUTES } from "@/lib/config";
import { useProfileStore } from "@/store/profile-store";
import { useRouter } from "next/navigation"

export default function NewProfilePage() {
    const router = useRouter();
    const addProfile = useProfileStore((state) => state.addProfile);
    const hasProfiles = useProfileStore((state) => state.profiles.length > 0);
    const goBack = () => router.push(ROUTES.profiles);

    return (
        <ProfileForm 
            title="Añadir perfil" 
            canBeKids={hasProfiles}
            onSubmit={(values) => { 
                addProfile(values); 
                goBack();
            }}
            onCancel={goBack}/>
    )
}
