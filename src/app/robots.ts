import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Admin and private/transactional pages; per-page noindex covers the rest.
        disallow: ["/admin", "/api/", "/ru/cart", "/kk/cart", "/ru/checkout", "/kk/checkout", "/ru/order/", "/kk/order/", "/ru/favorites", "/kk/favorites"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
