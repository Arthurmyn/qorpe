import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Qorpe",
    short_name: "Qorpe",
    description: "Корпе и текстиль оптом и в розницу",
    start_url: "/ru",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#7c031d",
    lang: "ru",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
