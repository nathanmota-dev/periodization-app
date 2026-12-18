import type { MetadataRoute } from "next";

import { appIdentity } from "./app-identity";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: appIdentity.name,
    short_name: appIdentity.shortName,
    description: appIdentity.description,
    lang: "pt-BR",
    scope: "/",
    start_url: "/",
    display: "standalone",
    background_color: appIdentity.themeColor,
    theme_color: appIdentity.themeColor,
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/pwa/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
