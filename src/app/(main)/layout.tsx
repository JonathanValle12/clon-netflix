import { RouteGuard } from "@/components/auth/RouteGuard";
import { Navbar } from "@/components/layout/Navbar";
import { MediaPreview } from "@/components/media/MediaPreview";
import { TrailerPlayer } from "@/components/trailer/TrailerPlayer";
import { ReactNode } from "react";

interface MainLayoutProps {
    children: ReactNode;
    modal: ReactNode;
}

export default function MainLayout({ children, modal }: MainLayoutProps) {
    return (
        <RouteGuard require="profile">
            <Navbar />
            <main>{children}</main>
            {modal}
            <MediaPreview />
            <TrailerPlayer />
        </RouteGuard>
    )
}
