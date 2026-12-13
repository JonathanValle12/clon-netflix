import { Metadata } from "next";
import { Suspense } from "react";
import { LanguageSelect } from "@/components/catalog/LanguageSelect";
import { LanguageResults } from "@/components/catalog/LanguageResults";
import { Spinner } from "@/components/ui/Spinner";
import { DEFAULT_LANGUAGE, isLanguage } from "@/lib/tmdb/languages";
import styles from "@/styles/catalog/Catalog.module.css";

export const metadata: Metadata = { title: "Explorar por idiomas" };

interface LanguagesPageProps {
    searchParams: Promise<{ lang?: string }>;
}

export default async function LanguagesPage({ searchParams }: LanguagesPageProps) {
    const { lang } = await searchParams;
    const language = isLanguage(lang) ? lang : DEFAULT_LANGUAGE;

    return (
        <div className={styles.page}>
            <div className={styles.toolbar}>
                <h1 className={styles.heading}>Explorar por idiomas</h1>
                <div className={styles.filters}>
                    <span>Selecciona tus preferencias</span>
                    <span className={styles.mode}>Idioma original</span>
                    <LanguageSelect value={language} />
                </div>
            </div>

            <Suspense key={language} fallback={<div className={styles.loading}><Spinner /></div>}>
                <LanguageResults language={language} />
            </Suspense>
        </div>
    )
}