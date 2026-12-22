import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import {
  SUPPLY_CATEGORIES,
  buildMarketItemUrl,
  fetchAllMarketplaceProducts,
  getSupplyCategoryBySlug,
  inferMedicalBrand,
  matchProductToCategorySlug,
} from "@/lib/seo/supply-categories";

export const revalidate = 3600;

type Params = Promise<{ locale: string; categoria: string }>;

export async function generateStaticParams() {
  return SUPPLY_CATEGORIES.map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, categoria } = await params;
  const hub = getSupplyCategoryBySlug(categoria);
  if (!hub) {
    return { title: "Categoría no encontrada | QuHealthy" };
  }

  const canonicalUrl = `https://www.quhealthy.org/es/insumos-medicos/${hub.slug}`;

  return {
    title: hub.title,
    description: hub.metaDescription,
    ...(locale === "en" ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        es: canonicalUrl,
        "x-default": canonicalUrl,
      },
    },
    openGraph: {
      title: hub.title,
      description: hub.metaDescription,
      url: canonicalUrl,
      siteName: "QuHealthy",
      type: "website",
    },
  };
}

function formatMxn(price?: number): string {
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    return "Consultar precio";
  }
  return `$${price.toLocaleString("es-MX", {
    minimumFractionDigits: price % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} MXN`;
}

export default async function SupplyCategoryHubPage({
  params,
}: {
  params: Params;
}) {
  const { categoria } = await params;
  const hub = getSupplyCategoryBySlug(categoria);

  if (!hub) {
    notFound();
  }

  const allProducts = await fetchAllMarketplaceProducts(10);
  const matchingProducts =
    hub.slug === "consumibles-y-material-clinico"
      ? allProducts
      : allProducts.filter((p) => matchProductToCategorySlug(p) === hub.slug);

  const displayProducts = matchingProducts.length > 0 ? matchingProducts : allProducts.slice(0, 24);
  const canonicalUrl = `https://www.quhealthy.org/es/insumos-medicos/${hub.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: hub.h1,
      description: hub.metaDescription,
      url: canonicalUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: hub.name,
      numberOfItems: displayProducts.length,
      itemListElement: displayProducts.slice(0, 30).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: buildMarketItemUrl(item.id, item.name),
        name: item.name,
      })),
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
        {
          "@type": "ListItem",
          position: 3,
          name: hub.name,
          item: canonicalUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: hub.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    },
  ];

  const siblingCategories = SUPPLY_CATEGORIES.filter((c) => c.slug !== hub.slug);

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
          <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Link href="/es" className="hover:text-emerald-600 transition-colors">
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href="/es/insumos-medicos"
              className="hover:text-emerald-600 transition-colors"
            >
              Insumos Médicos
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 dark:text-white font-bold">
              {hub.shortName}
            </span>
          </nav>

          {/* Hero */}
          <section className="rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 p-7 sm:p-10 shadow-sm space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              <Boxes className="w-3.5 h-3.5" />
              <span>
                {displayProducts.length}{" "}
                {displayProducts.length === 1 ? "producto disponible" : "productos disponibles"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
              {hub.h1}
            </h1>

            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">
              {hub.intro}
            </p>
          </section>

          {/* Catálogo de Productos Indexables */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white">
                Productos y precios en MXN
              </h2>
              <Link
                href="/es/discover?type=PRODUCT"
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>Filtrar en el buscador</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayProducts.map((product) => {
                const href = buildMarketItemUrl(product.id, product.name, "");
                const brand = inferMedicalBrand(product);
                const inStock =
                  typeof product.stockQuantity !== "number" || product.stockQuantity > 0;

                return (
                  <Link
                    key={product.id}
                    href={href}
                    className="group rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 hover:border-emerald-500/60 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-gray-100 dark:bg-[#141414] relative overflow-hidden flex items-center justify-center">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <Tag className="w-10 h-10 text-gray-300 dark:text-gray-700" />
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 dark:bg-[#0a0a0a]/90 text-[10px] font-extrabold text-gray-700 dark:text-gray-200 border border-gray-200/70 dark:border-gray-700">
                        {brand}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-extrabold text-gray-900 dark:text-white leading-snug line-clamp-2 group-hover:text-emerald-600 transition-colors">
                          {product.name}
                        </h3>
                        {product.providerName && (
                          <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate">
                            Proveedor: {product.providerName}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
                        <span className="text-base font-black font-mono text-gray-900 dark:text-white">
                          {formatMxn(product.price)}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            inStock
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                          }`}
                        >
                          {inStock ? "Disponible" : "Consultar stock"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Guía de compra técnica */}
          <section className="rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 p-7 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Guía de Compra B2B / Clínica</span>
            </div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white">
              {hub.buyingGuideTitle}
            </h2>
            <ul className="space-y-2.5">
              {hub.buyingGuidePoints.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-600" />
                Envío nacional rastreable
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Compra protegida + Factura CFDI 4.0
              </span>
            </div>
          </section>

          {/* Preguntas Frecuentes */}
          <section className="rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 p-7 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <HelpCircle className="w-4 h-4" />
              <span>Preguntas Frecuentes</span>
            </div>
            <div className="space-y-4">
              {hub.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-gray-50/80 dark:bg-[#121212] border border-gray-100 dark:border-gray-800 p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Otras categorías (enlazado interno) */}
          <section className="space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Explorar otras categorías de insumos médicos
            </h2>
            <div className="flex flex-wrap gap-2">
              {siblingCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/es/insumos-medicos/${cat.slug}`}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0c0c0c] border border-gray-200 dark:border-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-700 dark:text-gray-300 hover:text-emerald-600 transition-colors"
                >
                  {cat.shortName}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
