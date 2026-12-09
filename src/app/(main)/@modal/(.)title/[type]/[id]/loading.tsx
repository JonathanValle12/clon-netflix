import { Spinner } from "@/components/ui/Spinner";
import styles from "@/styles/title/TitleModal.module.css";

export default function Loading() {
    return (
        <div className={styles.loading}>
            <Spinner />
        </div>
    )
}