import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa Cachagua 🏖️",
  description: "Calendario para organizar quién va a la playa cada fin de semana",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-sky-50 text-slate-900">{children}</body>
    </html>
  );
}
