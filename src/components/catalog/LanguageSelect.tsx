"use client"

import { LANGUAGES } from "@/lib/tmdb/languages";
import { useRouter } from "next/navigation"
import styles from "@/styles/catalog/Catalog.module.css";
import { ROUTES } from "@/lib/config";

export function LanguageSelect({ value }: { value: string }) {
    const router = useRouter();

    return (
        <select
            className={styles.select}
            value={value}
            onChange={(event) => router.push(`${ROUTES.languages}?lang=${event.target.value}`)}
            aria-label="Idioma">
                
            {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code}>
                    {language.name}
                </option>
            ))}
        </select>
    )
}