import { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/lib/config";
import { Logo } from "@/components/ui/Logo";
import styles from "@/styles/pages/StatusPage.module.css";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
    return (
        <div className={styles.screen}>
            <header className={styles.header}>
                <Logo href={ROUTES.browse} />
            </header>

            <div className={styles.page}>
                <h1 className={styles.title}>¿Te has perdido?</h1>
                <p className={styles.text}>Lo sentimos, no hemos encontrado esa página. Encontrarás mucho que ver en la página de inicio.</p>
                <Link href={ROUTES.browse} className="btn btn-light">Ir al inicio</Link>
                <p className={styles.code}>Código de error <strong>NSES-404</strong></p>
            </div>
        </div>
    );
}
