import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { IconType } from "react-icons";
import { MdChevronRight } from "react-icons/md";
import styles from "@/styles/profiles/Settings.module.css";

interface SettingsRowProps {
    icon?: IconType;
    leading?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    expanded?: boolean;
    onToggle?: () => void;
    danger?: boolean;
    children?: ReactNode;
}

export function SettingsRow({ 
    icon: Icon, 
    leading, 
    title, 
    description, 
    action, 
    expanded = false, 
    onToggle, 
    danger = false, 
    children
}: SettingsRowProps) {
    const content = (
    <>
      <span className={styles.rowIcon}>{leading ?? (Icon && <Icon aria-hidden="true" />)}</span>
      <span className={styles.rowText}>
        <span className={cn(styles.rowTitle, danger && styles.danger)}>{title}</span>
        {description && <span className={styles.rowDescription}>{description}</span>}
      </span>
      {action ?? (onToggle && <MdChevronRight className={cn(styles.chevron, expanded && styles.chevronOpen)} />)}
    </>
  );

  return (
    <div className={styles.row}>
        {onToggle && !action ? (
            <button type="button" className={styles.rowHeader} onClick={onToggle} aria-expanded={expanded}>
                {content}
            </button>
        ) : (
            <div className={styles.rowHeader}>{content}</div>
        )}
        {expanded && children && <div className={styles.rowBody}>{children}</div>}
    </div>
  )
}