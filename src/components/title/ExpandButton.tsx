import { MdKeyboardArrowDown } from "react-icons/md";
import { cn } from "@/lib/utils";
import styles from "@/styles/title/ExpandButton.module.css";

interface ExpandButtonProps {
    expanded: boolean;
    onClick: () => void;
}

export function ExpandButton({ expanded, onClick }: ExpandButtonProps) {
    return (
        <div className={styles.divider}>
            <button 
                type="button" 
                className={cn("icon-btn", styles.button, expanded && styles.expanded)}
                onClick={onClick}
                aria-label={expanded ? "Mostrar menos" : "Mostrar más"}>
                
                <MdKeyboardArrowDown />
            </button>
        </div>
    )
}