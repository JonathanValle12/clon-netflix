import styles from "@/styles/ui/Toggle.module.css";

interface ToggleProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
    return (
        <button 
            type="button" 
            role="switch" 
            aria-checked={checked} 
            aria-label={label} 
            className={styles.toggle} 
            onClick={() => onChange(!checked)}>
            <span className={styles.thumb} />
        </button>
    )
}