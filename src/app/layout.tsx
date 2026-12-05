import { APP_NAME } from "@/lib/config";
import "@/styles/globals.css"
import { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}`},
  description: "Clon de Netflix hecho con Next.js, TypeScript, Zustand y la API de TMDB"
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
