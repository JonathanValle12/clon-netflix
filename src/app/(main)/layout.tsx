import { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProfilePreferences } from "@/components/layout/ProfilePreferences";
import { MediaPreview } from "@/components/media/MediaPreview";
import { TrailerPlayer } from "@/components/trailer/TrailerPlayer";

interface MainLayoutProps {
    children: ReactNode;
    modal: ReactNode;
}

export default function MainLayout({ children, modal }: MainLayoutProps) {
    return (
        <RouteGuard require="profile">
            <ProfilePreferences />
            <Navbar />
            <main>{children}</main>
            <Footer />
            {modal}
            <MediaPreview />
            <TrailerPlayer />
        </RouteGuard>
    )
}
