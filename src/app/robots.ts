import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Private/transactional pages. The admin path is deliberately not listed here (it would reveal it); its pages are noindex.
        disallow: ["/api/", "/ru/cart", "/kk/cart", "/ru/checkout", "/kk/checkout", "/ru/order/", "/kk/order/", "/ru/favorites", "/kk/favorites"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
