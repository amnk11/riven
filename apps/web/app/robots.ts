import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://rivenforms.in";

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
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
