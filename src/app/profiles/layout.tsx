import { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";

export default function ProfilesLayout({ children }: { children: ReactNode }) {
    return (
        <RouteGuard require="user">{children}</RouteGuard>
    )
}