import type { MetadataRoute } from "next";
import { BLOCKED_BOTS } from "@/lib/bots";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Páginas con filtros en la URL: casi infinitas combinaciones, y cada una se calcula en el servidor
        disallow: ["/api/", "/*?tab=", "/*/compare?", "/*/telemetry?"],
      },
      { userAgent: BLOCKED_BOTS, disallow: "/" },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
