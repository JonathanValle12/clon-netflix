"use client"

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { ROUTES } from "@/lib/config";
import { syncKidsCookie } from "@/lib/kids";
import { useProfileStore } from "@/store/profile-store";
import type { Profile } from "@/types/user";

interface EnterOptions {
    stay?: boolean;
}

export function useEnterProfile() {
    const router = useRouter();
    const selectProfile = useProfileStore((state) => state.selectProfile);

    return useCallback((profile: Profile, { stay = false }: EnterOptions = {}) => {
        selectProfile(profile.id);
        const audienceChanged = syncKidsCookie(profile.kids);

        // Desde el menú se queda en la página; si cambia el tipo de perfil, recarga
        if (stay) {
            if (audienceChanged) window.location.reload();
            return;
        }

        // Recarga completa para que el servidor lea la nueva cookie
        if (audienceChanged) window.location.assign(ROUTES.browse);
        else router.push(ROUTES.browse);
    }, [router, selectProfile]);
}
