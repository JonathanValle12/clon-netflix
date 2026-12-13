"use client"

import { ReactNode, useCallback, useEffect, useState } from "react";
import { MdClose } from "react-icons/md";
import { usePathname, useRouter } from "next/navigation";
import { useModalBehavior } from "@/hooks/use-modal-behavior";
import { useTrailerStore } from "@/store/trailer-store";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/config";
import styles from "@/styles/title/TitleModal.module.css";

// Recuerda si la ficha se abrió por URL directa para saber cómo cerrarla
let openedDirectly = false;

interface TitleModalProps {
    children: ReactNode;
    direct?: boolean;
}

export function TitleModal({ children, direct = false }: TitleModalProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [initialPath] = useState(pathname);
    const trailerOpen = useTrailerStore((state) => state.media !== null);
    // La ficha de la página directa se oculta al navegar a otra ruta
    const hidden = direct && pathname !== initialPath;

    useEffect(() => {
        if (direct) openedDirectly = true;
    }, [direct]);

    const close = useCallback(() => {
        // Abierta desde la web vuelve atrás; abierta por URL va al inicio
        if (!openedDirectly) {
            router.back();
            return;
        }
        openedDirectly = false;
        router.push(ROUTES.browse);
    }, [router]);

    useModalBehavior(!trailerOpen && !hidden, close);

    if (hidden) return null;

    return (
        <div className={styles.overlay} onClick={close}>
            <div className={styles.modal} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
                <button type="button" className={cn("icon-btn", styles.close)} onClick={close} aria-label="Cerrar">
                    <MdClose />
                </button>
                {children}
            </div>
        </div>
    )
}