import type { Metadata } from "next";
import React from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === "en";
  const siteUrl = "https://www.quhealthy.org";

  return {
    title: isEnglish ? "Site Map | QuHealthy" : "Mapa del Sitio | QuHealthy",
    description: isEnglish
      ? "Browse all public sections, medical directory, marketplace, and resources on QuHealthy."
      : "Explora todas las secciones públicas, directorio médico, marketplace y recursos de QuHealthy.",
    alternates: {
      canonical: `${siteUrl}/${locale}/sitemap`,
      languages: {
        es: `${siteUrl}/es/sitemap`,
        en: `${siteUrl}/en/sitemap`,
        "x-default": `${siteUrl}/es/sitemap`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function SitemapPublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
