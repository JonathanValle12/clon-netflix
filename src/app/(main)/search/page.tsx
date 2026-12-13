import { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/search/SearchResults";
import styles from "@/styles/pages/Search.module.css";

export const metadata: Metadata = { title: "Buscar" };

export default function SearchPage() {
    return (
        <div className={styles.page}>
            <Suspense>
                <SearchResults />
            </Suspense>
        </div>

    )
}