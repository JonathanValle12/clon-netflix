
import Link from "next/link";
import { MdBlock } from "react-icons/md";
import { ROUTES } from "@/lib/config";
import styles from "@/styles/title/KidsBlocked.module.css";

export function KidsBlocked() {
    return (
        <div className={styles.blocked}>
            <MdBlock className={styles.icon} aria-hidden="true" />
            <h2>Este título no está disponible en perfiles infantiles</h2>
            <p>Busca otra serie o película para toda la familia.</p>
            <Link href={ROUTES.browse} className="btn btn-light">Volver al inicio</Link>
        </div>
    )
}