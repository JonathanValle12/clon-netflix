import { cn } from "@/lib/utils";
import styles from "@/styles/ui/KidsWordmark.module.css";

const WORD = "Infantil";

export function KidsWordmark({ className }: { className?: string }) {
    return (
        <span className={cn(styles.wordmark, className)} aria-label={WORD}>
            {WORD.split("").map((letter, index) => (
                <span key={index} aria-hidden="true">{letter}</span>
            ))}
        </span>
    );
}
