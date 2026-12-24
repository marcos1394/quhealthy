import type { Metadata } from "next";
import React from "react";

const marketMeta = {
  es: {
    title: "Marketplace de Insumos Médicos y Equipamiento Clínico",
    description:
      "Compra insumos médicos, instrumental quirúrgico, consumibles hospitalarios y equipamiento verificado con envío a todo México en QuHealthy Marketplace.",
    ogTitle: "Marketplace de Insumos Médicos en México | QuHealthy",
    ogDescription:
      "Catálogo verificado de insumos médicos, suturas, grapadoras quirúrgicas y equipamiento clínico con envío nacional.",
  },
  en: {
    title: "Medical Supplies & Clinical Equipment Marketplace",
    description:
      "Shop verified medical supplies, surgical instruments, hospital consumables, and clinical equipment with nationwide shipping on QuHealthy Marketplace.",
    ogTitle: "Medical Supplies & Clinical Equipment Marketplace | QuHealthy",
    ogDescription:
      "Verified catalog of medical supplies, surgical devices, and clinical equipment with fast delivery.",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEnglish = locale === "en";
  const content = marketMeta[isEnglish ? "en" : "es"];
  const siteUrl = "https://www.quhealthy.org";

  return {
    metadataBase: new URL(siteUrl),
    title: content.title,
    description: content.description,
    openGraph: {
      title: content.ogTitle,
      description: content.ogDescription,
      url: `${siteUrl}/${locale}/market`,
      siteName: "QuHealthy",
      images: [
        {
          url: `${siteUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: content.ogTitle,
        },
      ],
      locale: isEnglish ? "en_US" : "es_MX",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: content.ogTitle,
      description: content.ogDescription,
      images: [`${siteUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${siteUrl}/${locale}/market`,
      languages: {
        es: `${siteUrl}/es/market`,
        en: `${siteUrl}/en/market`,
        "x-default": `${siteUrl}/es/market`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function MarketPublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
