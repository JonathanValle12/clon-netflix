import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
    return (
        <RouteGuard require="guest">
            <AuthShell>
                <LoginForm />
            </AuthShell>
        </RouteGuard>
    )
}