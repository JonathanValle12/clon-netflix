"use client"

import Link from "next/link";
import { ROUTES } from "@/lib/config";
import styles from "@/styles/pages/StatusPage.module.css";

interface ErrorPageProps {
    error: unknown;
    retry: () => void;
}

export default function ErrorPage({ retry }: ErrorPageProps) {
    return (
        <div className={styles.page}>
            <h1 className={styles.title}>Algo ha ido mal</h1>
            <p className={styles.text}>No hemos podido cargar esta página. Puede ser un problema momentáneo, vuelve a intentarlo.</p>
            <div className={styles.actions}>
                <button type="button" className="btn btn-light" onClick={retry}>Reintentar</button>
                <Link href={ROUTES.browse} className={styles.link}>Ir al inicio</Link>
            </div>
        </div>
    );
}
