import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BiharMed — Healthcare Directory",
    short_name: "BiharMed",
    description:
      "Search, compare, and book 5-minute appointments with verified doctors, clinics, hospitals, labs, and pharmacies across Bihar.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F7FA",
    theme_color: "#28328C",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/biharmed-icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/biharmed-icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
