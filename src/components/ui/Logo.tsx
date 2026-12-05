import { APP_NAME } from "@/lib/config";
import Link from "next/link";
import styles from "@/styles/ui/Logo.module.css";

interface LogoProps {
    href?: string;
    size?: "sm" | "lg";
}

export function Logo({ href = "/", size = "sm" }: LogoProps) {
    return (
        <Link href={href} className={`${styles.logo} ${styles[size]}`}>
            {APP_NAME}
        </Link>
    )
}