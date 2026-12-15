import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/manage/referee",
    name: "GTM Árbitros",
    short_name: "GTM Árbitros",
    description:
      "Panel móvil de árbitros de GTM para controlar partidos, tiempos, resultados e incidencias.",
    lang: "es",
    start_url: "/manage/referee",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#F6F8F7",
    theme_color: "#11603A",
    categories: ["sports", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Panel del árbitro",
        short_name: "Partidos",
        description: "Abrir los partidos asignados y el control en directo.",
        url: "/manage/referee",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    ],
  };
}
