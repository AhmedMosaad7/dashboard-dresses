import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://mennasdresses.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/shop/*", "/contact"],
        disallow: [
          "/api/*",
          "/login",
          "/dashboard",
          "/dashboard/*",
          "/admin",
          "/admin/*",
          "/dresses",
          "/dresses/*",
          "/customers",
          "/customers/*",
          "/rentals",
          "/rentals/*",
          "/users",
          "/users/*",
          "/branches",
          "/branches/*",
          "/categories",
          "/categories/*",
          "/discounts",
          "/discounts/*",
          "/reviews",
          "/_next/*",
          "/api-docs",
        ],
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/shop", "/shop/*", "/contact"],
        disallow: [
          "/api/*",
          "/login",
          "/dashboard/*",
          "/_next/*",
        ],
      },
      {
        userAgent: "Bingbot",
        allow: ["/", "/shop", "/shop/*", "/contact"],
        disallow: [
          "/api/*",
          "/login",
          "/dashboard/*",
          "/_next/*",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}

