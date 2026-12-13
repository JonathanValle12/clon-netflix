"use client";

import { useMounted } from "@/hooks/use-mounted";
import { ROUTES } from "@/lib/config";
import { useAuthStore } from "@/store/auth-store";
import { useActiveProfile } from "@/store/profile-store";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { Spinner } from "../ui/Spinner";

type Requirement = "guest" | "user" | "profile";

interface RouteGuardProps {
    require: Requirement;
    children: ReactNode;
}

// Decide a dónde redirigir según haya sesión y perfil
function getRedirect(require: Requirement, hasUser: boolean, hasProfile: boolean): string | null {
    if (require === "guest") return hasUser ? ROUTES.profiles : null;
    if (!hasUser) return ROUTES.login;
    if (require === "profile" && !hasProfile) return ROUTES.profiles;
    return null;
}

export function RouteGuard({ require, children}: RouteGuardProps) {
    const mounted = useMounted();
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const activeProfile = useActiveProfile();

    const redirectTo = getRedirect(require, Boolean(user), Boolean(activeProfile));

    useEffect(() => {
        if (mounted && redirectTo) router.replace(redirectTo);
    }, [mounted, redirectTo, router]);

    // Hasta leer localStorage no se sabe si hay sesión
    if (!mounted || redirectTo) return <Spinner fullScreen />

    return <>{children}</>
}
