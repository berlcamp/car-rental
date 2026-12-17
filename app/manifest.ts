import type { MetadataRoute } from "next";

/** Lets phones add the site to the home screen with the red car icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ozamiz Car Rental",
    short_name: "Car Rental",
    start_url: "/",
    display: "standalone",
    background_color: "#071d4f",
    theme_color: "#071d4f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
