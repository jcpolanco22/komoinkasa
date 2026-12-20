import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Komo en Kasa | Coffee Shop · Café Bar & Snack en Santiago",
  description:
    "Café bar y snack en un ambiente acogedor para toda la familia, con música y TV a su gusto para disfrutar como en casa. Calle Parada Vieja, Monte Adentro, Santiago.",
  icons: {
    icon: "/images/logo.jpg",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FAF5EE] text-[#2C1D16] antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
