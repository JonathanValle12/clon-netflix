import { cn } from "@/lib/utils";
import styles from "@/styles/media/CertificationBadge.module.css";

function toneClass(certification: string): string {
  const age = parseInt(certification, 10);
  if (Number.isNaN(age) || age < 12) return styles.all;
  if (age < 16) return styles.age12;
  if (age < 18) return styles.age16;
  return styles.age18;
}

export function CertificationBadge({ certification }: { certification: string }) {
  return <span className={cn(styles.badge, toneClass(certification))}>{certification}</span>;
}
