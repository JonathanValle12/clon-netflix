"use client"

import { useActiveProfile } from "@/store/profile-store"
import { useEffect } from "react";
import { syncKidsCookie } from "@/lib/kids";

export function ProfilePreferences() {
    const profile = useActiveProfile();
    const cardSize = profile?.cardSize ?? "medium";
    const reduceMotion = profile?.reduceMotion ?? false;
    const kids = profile?.kids ?? false;

    // Por si la cookie no coincide con el perfil activo 
    useEffect(() => {
        if (syncKidsCookie(kids)) window.location.reload();
    }, [kids]);

    useEffect(() => {
        const root = document.documentElement;
        // El CSS lee estos atributos para el tamaño de tarjetas y reducir animaciones
        root.dataset.cardSize = cardSize;
        root.toggleAttribute("data-reduce-motion", reduceMotion);

        return () => {
            delete root.dataset.cardSize;
            root.removeAttribute("data-reduce-motion");
        };
    }, [cardSize, reduceMotion]);

    return null;
}
