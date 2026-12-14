import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Periodization Logbook",
  description: "Registre seus treinos e acompanhe sua progressão.",
};

export const viewport: Viewport = {
  themeColor: "#0e0f11",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={archivo.variable} lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
