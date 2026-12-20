import { siteUrl } from "~/lib/site-url";
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/dashboard/",
          "/api/",
          "/form/",
          "/forgot-password",
          "/reset-password",
        ],
      },
      {
        userAgent: "GPTBot",
        allow: "/",
        disallow: ["/dashboard", "/dashboard/", "/api/", "/form/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
