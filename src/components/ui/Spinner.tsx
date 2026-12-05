import { cn } from "@/lib/utils";
import styles from "@/styles/ui/Spinner.module.css";

interface SpinnerProps {
    fullScreen?: boolean;
}

export function Spinner({ fullScreen = false }: SpinnerProps) {
    return (
        <div className={cn(styles.wrapper, fullScreen && styles.fullScreen)}>
            <span className={styles.spinner} aria-label="Cargando" />
        </div>
    )
}