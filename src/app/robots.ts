import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Previews e ambientes não-produção: bloqueio total (reforçado pelo
  // header X-Robots-Tag configurado em next.config.ts).
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // A /busca/ não entra aqui: ela tem noindex, e o Google só lê o noindex
        // se puder abrir a página. Bloqueada no robots.txt, ela aparecia no
        // Search Console como "Bloqueada pelo robots.txt" (Renato, 04/12/2026).
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
