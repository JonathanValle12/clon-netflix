import { RouteGuard } from "@/components/auth/RouteGuard";
import { Navbar } from "@/components/layout/Navbar";
import { MediaPreview } from "@/components/media/MediaPreview";
import { TrailerModal } from "@/components/trailer/TrailerModal";
import { ReactNode } from "react";

export default function MainLayout({ children }: { children: ReactNode }) {
    return (
        <RouteGuard require="profile">
            <Navbar />
            <main>{children}</main>
            <MediaPreview />
            <TrailerModal />
        </RouteGuard>
    )
}