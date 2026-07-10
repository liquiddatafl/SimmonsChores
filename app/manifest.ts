import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ChoreFlow Chore Tracker",
    short_name: "ChoreFlow",
    description: "Track daily, weekly, and monthly chores.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f3ec",
    theme_color: "#5f6f52",
    orientation: "any",
    icons: [
      { src: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { src: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" }
    ]
  };
}
