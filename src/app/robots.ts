import { baseURL } from "@/resources";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/authenticate", "/api/check-auth", "/api/og/fetch", "/api/og/proxy"],
      },
    ],
    sitemap: `${baseURL}/sitemap.xml`,
  };
}
