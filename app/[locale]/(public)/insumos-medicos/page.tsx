import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  SUPPLY_CATEGORIES,
  fetchAllMarketplaceProducts,
  matchProductToCategorySlug,
} from "@/lib/seo/supply-categories";

export const revalidate = 3600;

type Params = Promise<{ locale: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale } = await params;
  const canonicalUrl = "https://www.quhealthy.org/es/insumos-medicos";

  return {
    title: "Insumos Médicos y Material Quirúrgico en México — Precios MXN | QuHealthy",
    description:
      "Catálogo oficial de insumos médicos, laparoscopía, grapadoras Endo GIA, ProTack, AbsorbaTack, Hem-o-lok, drenajes Blake, mallas Bard y equipo Stryker con envío a todo México y factura CFDI.",
    ...(locale === "en" ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        es: canonicalUrl,
        "x-default": canonicalUrl,
      },
    },
    openGraph: {
      title: "Insumos Médicos y Material Quirúrgico en México | QuHealthy",
      description:
        "Compara precios en MXN y compra insumos quirúrgicos y equipo biomédico de proveedores verificados en México.",
      url: canonicalUrl,
      siteName: "QuHealthy",
      type: "website",
    },
  };
}

export default async function InsumosMedicosIndexPage() {
  const products = await fetchAllMarketplaceProducts(10);

  const countsBySlug = new Map<string, number>();
  for (const product of products) {
    const slug = matchProductToCategorySlug(product);
    countsBySlug.set(slug, (countsBySlug.get(slug) || 0) + 1);
  }

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Catálogo de Insumos Médicos y Material Quirúrgico en México",
      url: "https://www.quhealthy.org/es/insumos-medicos",
      description:
        "Categorías especializadas de insumos quirúrgicos, laparoscopía, grapadoras, drenajes, mallas y equipo biomédico en México.",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Inicio",
          item: "https://www.quhealthy.org/es",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Insumos Médicos",
          item: "https://www.quhealthy.org/es/insumos-medicos",
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <main className="min-h-screen bg-gray-50/40 dark:bg-[#070707] pt-28 pb-24 font-sans">
        <div className="container mx-auto px-4 sm:px-6 md:px-10 max-w-6xl space-y-10">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Link href="/es" className="hover:text-emerald-600 transition-colors">
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 dark:text-white font-bold">
              Insumos Médicos
            </span>
          </nav>

          {/* Hero */}
          <section className="rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 p-8 sm:p-10 shadow-sm space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              <Boxes className="w-3.5 h-3.5" />
              <span>Marketplace de Insumos Médicos · {products.length} productos activos</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight max-w-3xl">
              Insumos Médicos, Material Quirúrgico y Equipo Biomédico en México
            </h1>

            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">
              Explora nuestras categorías especializadas con precios visibles en pesos mexicanos (MXN), compra protegida, emisión de factura CFDI 4.0 y despacho a clínicas, consultorios y hospitales en todo el país.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-gray-50 dark:bg-[#121212] border border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-300">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Envío rastreable a todo México</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-gray-50 dark:bg-[#121212] border border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-300">
                <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Factura CFDI 4.0 disponible</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-gray-50 dark:bg-[#121212] border border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-300">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Proveedores verificados + compra protegida</span>
              </div>
            </div>
          </section>

          {/* Grid de Categorías */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SUPPLY_CATEGORIES.map((category) => {
              const count =
                category.slug === "consumibles-y-material-clinico"
                  ? products.length
                  : countsBySlug.get(category.slug) || 0;

              return (
                <Link
                  key={category.slug}
                  href={`/es/insumos-medicos/${category.slug}`}
                  className="group rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 hover:border-emerald-500/60 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/50 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        {count} {count === 1 ? "producto" : "productos"}
                      </span>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                    </div>

                    <h2 className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight leading-snug">
                      {category.name}
                    </h2>

                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-3">
                      {category.intro}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ver catálogo y precios en MXN</span>
                  </div>
                </Link>
              );
            })}
          </section>
        </div>
      </main>
    </>
  );
}
