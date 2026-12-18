import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";

import { appIdentity } from "./app-identity";
import { PwaProvider } from "./components/pwa";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: appIdentity.name,
  description: appIdentity.description,
  appleWebApp: {
    capable: true,
    title: appIdentity.shortName,
    statusBarStyle: "black",
  },
  icons: {
    icon: { url: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
    apple: { url: "/pwa/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  themeColor: appIdentity.themeColor,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={archivo.variable} lang="pt-BR">
      <body>
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
