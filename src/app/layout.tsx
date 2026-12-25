import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Check sécurité gratuit pour votre site | Seb Digital",
  description:
    "Vérifiez les réglages de sécurité visibles de votre site. Un rapport en français clair, sans test intrusif.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
