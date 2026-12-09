import { TitleModal } from "@/components/title/TitleModal";
import { ReactNode } from "react";

export default function TitleModalLayout({ children }: { children: ReactNode }) {
    return <TitleModal>{children}</TitleModal>
}