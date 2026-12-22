import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Tag as TagIcon,
  Building2,
  Video,
  MapPin,
  Clock,
  Package,
  Layers,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  FileCheck,
  Award,
  BookOpen,
  TrendingDown,
} from "lucide-react";
import { CatalogItemDTO } from "@/types/catalog";
import { AddToCartButton } from "./AddToCartButton";
import { ProviderTrustCard } from "./ProviderTrustCard";
import { MoreFromProvider } from "./MoreFromProvider";
import { SmartFavoriteButton } from "./SmartFavoriteButton";
import { ItemShareButton } from "./ItemShareButton";
import { CourseDetailsSection } from "./CourseDetailsSection";
import { PackageDetailsSection } from "./PackageDetailsSection";
import { MarketplaceFaqSection } from "./MarketplaceFaqSection";
import { StickyBottomBar } from "./StickyBottomBar";
import { ItemViewTracker } from "./ItemViewTracker";
import { GuestStorefrontBanner } from "@/components/store/GuestStorefrontBanner";
import {
  ProductReviewsSection,
  PublicProductReview,
  PublicProductReviewStats,
} from "@/components/market/ProductReviewsSection";
import {
  getSupplyCategoryBySlug,
  inferMedicalBrand,
  matchProductToCategorySlug,
} from "@/lib/seo/supply-categories";

export const revalidate = 300; // ISR 5 min: acelera TTFB para Googlebot y usuarios

function formatMxnPrice(price?: number, currency = "MXN"): string | null {
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    return null;
  }
  const formatted = price.toLocaleString("es-MX", {
    minimumFractionDigits: price % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `$${formatted} ${currency}`;
}

function getPriceValidUntilIso(): string {
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);
  return nextYear.toISOString().slice(0, 10);
}

async function getCatalogItem(id: string): Promise<CatalogItemDTO | null> {
  try {
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "https://api.quhealthy.org"
    ).replace(/\/$/, "");
    const res = await fetch(`${baseUrl}/api/catalog/items/${id}`, {
      next: { revalidate: 300 },
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; QuHealthy/1.0; +Next.js Server)",
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error("Error fetching catalog item:", error);
    return null;
  }
}

async function getProviderProfile(providerId: number) {
  try {
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "https://api.quhealthy.org"
    ).replace(/\/$/, "");
    const res = await fetch(
      `${baseUrl}/api/catalog/store/profile/${providerId}`,
      {
        next: { revalidate: 300 },
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (compatible; QuHealthy/1.0; +Next.js Server)",
        },
      }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error("Error fetching provider profile:", error);
    return null;
  }
}

async function getProviderItems(
  providerId: number
): Promise<CatalogItemDTO[]> {
  try {
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "https://api.quhealthy.org"
    ).replace(/\/$/, "");
    const res = await fetch(
      `${baseUrl}/api/catalog/provider/${providerId}/items`,
      {
        next: { revalidate: 300 },
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (compatible; QuHealthy/1.0; +Next.js Server)",
        },
      }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.content || [];
  } catch (error) {
    console.error("Error fetching provider items:", error);
    return [];
  }
}

async function getProductReviewsData(productId: number | string): Promise<{
  reviews: PublicProductReview[];
  stats: PublicProductReviewStats;
}> {
  const empty = {
    reviews: [] as PublicProductReview[],
    stats: { averageRating: 0, totalReviews: 0, verifiedReviewCount: 0 },
  };
  if (!productId) return empty;
  try {
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "https://api.quhealthy.org"
    ).replace(/\/$/, "");
    const headers = {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (compatible; QuHealthy/1.0; +Next.js Server)",
    };
    const [reviewsRes, statsRes] = await Promise.all([
      fetch(`${baseUrl}/api/reviews/product/${productId}?page=0&size=10`, {
        next: { revalidate: 300 },
        headers,
      }),
      fetch(`${baseUrl}/api/reviews/product/${productId}/stats`, {
        next: { revalidate: 300 },
        headers,
      }),
    ]);

    const reviewsJson = reviewsRes.ok ? await reviewsRes.json() : null;
    const statsJson = statsRes.ok ? await statsRes.json() : null;

    return {
      reviews: Array.isArray(reviewsJson?.content) ? reviewsJson.content : [],
      stats: {
        averageRating: Number(statsJson?.averageRating || 0),
        totalReviews: Number(statsJson?.totalReviews || 0),
        verifiedReviewCount: Number(statsJson?.verifiedReviewCount || 0),
      },
    };
  } catch (error) {
    console.error("Error fetching product reviews:", error);
    return empty;
  }
}

type Params = Promise<{ slug: string; locale: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const id = slug.split("-")[0];
  const item = await getCatalogItem(id);

  if (!item) {
    return { title: "Item no encontrado - QuHealthy" };
  }

  const provider = await getProviderProfile(item.providerId || 0);
  const providerImage =
    provider?.bannerUrl ||
    provider?.logoUrl ||
    (provider?.galleryImages && provider.galleryImages.length > 0
      ? provider.galleryImages[0].imageUrl
      : null);
  const imageUrl =
    item.imageUrl || providerImage || "https://www.quhealthy.org/og-image.png";

  const canonicalEsUrl = `https://www.quhealthy.org/es/market/item/${slug}`;
  const url = `https://www.quhealthy.org/${locale}/market/item/${slug}`;
  const currency = (item as any).currency || "MXN";
  const priceLabel = formatMxnPrice(item.price, currency);
  const cleanName = item.name.trim();
  const shortName = cleanName.length > 42 ? `${cleanName.slice(0, 41).trimEnd()}…` : cleanName;
  const providerDisplay = provider?.displayName?.trim();

  let title: string;
  if (locale === "en") {
    title = priceLabel
      ? `${shortName} — ${priceLabel}`
      : providerDisplay
        ? `${shortName} — ${providerDisplay}`
        : shortName;
  } else if (item.type === "SERVICE") {
    title = priceLabel
      ? `${shortName} — Consulta ${priceLabel}`
      : `${shortName} — Agenda Cita en México`;
  } else if (item.type === "COURSE") {
    title = priceLabel
      ? `${shortName} — Curso ${priceLabel}`
      : `${shortName} — Curso Online`;
  } else {
    title = priceLabel
      ? `${shortName} — Precio ${priceLabel}`
      : `${shortName} — Precio y Envío en México`;
  }

  const brandText = item.manufacturer ? ` (${item.manufacturer})` : "";
  const rawDescription = item.description?.replace(/\s+/g, " ").trim();
  const description =
    locale === "en"
      ? `${priceLabel ? `Price: ${priceLabel}. ` : ""}${rawDescription || `Buy ${cleanName}${brandText} from verified providers on QuHealthy.`}`.slice(
          0,
          160
        )
      : `${priceLabel ? `Precio: ${priceLabel}. ` : ""}${rawDescription ? `${rawDescription.slice(0, 95)} ` : `Compra ${cleanName}${brandText} en México. `}Envío seguro, factura CFDI y proveedor verificado en QuHealthy.`.slice(
          0,
          160
        );

  return {
    title,
    description,
    keywords: (item as any).searchTags
      ? (item as any).searchTags.join(", ")
      : `${cleanName}, ${cleanName} precio, comprar ${cleanName} México`,
    // Evita canibalización /en/ vs /es/ en Google México mientras las fichas sean en español
    ...(locale === "en"
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      url: canonicalEsUrl,
      siteName: "QuHealthy",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: cleanName,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    alternates: {
      // Consolidar canonical de fichas en español para evitar canibalización /en/ vs /es/ en México
      canonical: canonicalEsUrl,
      languages: {
        es: canonicalEsUrl,
        "x-default": canonicalEsUrl,
      },
    },
  };
}

export default async function MarketItemPage({
  params,
}: {
  params: Params;
}) {
  const { slug, locale } = await params;
  const id = slug.split("-")[0];
  const item = await getCatalogItem(id);

  if (!item) {
    notFound();
  }

  const [providerProfile, allProviderItems, productReviewsData] = await Promise.all([
    getProviderProfile(item.providerId || 0),
    getProviderItems(item.providerId || 0),
    getProductReviewsData(item.id || id),
  ]);

  const relatedItems = allProviderItems.filter((i) => i.id !== item.id);

  let schemaType = "Product";
  if (item.type === "SERVICE") schemaType = "Service";
  if (item.type === "COURSE") schemaType = "Course";

  const canonicalItemUrl = `https://www.quhealthy.org/es/market/item/${slug}`;
  const fallbackImage =
    item.imageUrl ||
    providerProfile?.bannerUrl ||
    providerProfile?.logoUrl ||
    "https://www.quhealthy.org/og-image.png";
  const currency = (item as any).currency || "MXN";
  const stockQty = (item as any).stockQuantity;
  const availability =
    typeof stockQty === "number" && stockQty <= 0
      ? "https://schema.org/OutOfStock"
      : "https://schema.org/InStock";

  const offerSchema: Record<string, unknown> = {
    "@type": "Offer",
    price: typeof item.price === "number" ? Number(item.price).toFixed(2) : item.price,
    priceCurrency: currency,
    availability,
    priceValidUntil: getPriceValidUntilIso(),
    url: canonicalItemUrl,
    seller: {
      "@type": "Organization",
      name: providerProfile?.displayName || "QuHealthy",
      url: providerProfile?.slug
        ? `https://www.quhealthy.org/es/store/${providerProfile.slug}`
        : "https://www.quhealthy.org",
    },
  };

  if (schemaType === "Product") {
    offerSchema.itemCondition = "https://schema.org/NewCondition";
    offerSchema.shippingDetails = {
      "@type": "OfferShippingDetails",
      shippingRate: {
        "@type": "MonetaryAmount",
        value: "0",
        currency,
      },
      shippingDestination: {
        "@type": "DefinedRegion",
        addressCountry: "MX",
      },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 5, unitCode: "DAY" },
      },
    };
    offerSchema.hasMerchantReturnPolicy = {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "MX",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 15,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: "https://schema.org/FreeReturn",
    };
  }

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: item.name,
    description:
      item.description ||
      `Adquiere ${item.name} en QuHealthy México con proveedores verificados.`,
    image: [fallbackImage],
    url: canonicalItemUrl,
    offers: offerSchema,
  };

  if (schemaType === "Product") {
    const resolvedSku = (item as any).sku || `QH-${item.id}`;
    jsonLd.sku = resolvedSku;
    jsonLd.mpn = (item as any).mpn || resolvedSku;
    if ((item as any).gtin) {
      const gtinStr = String((item as any).gtin).replace(/\D/g, "");
      if (gtinStr.length === 13) {
        jsonLd.gtin13 = gtinStr;
      } else if (gtinStr.length >= 8) {
        jsonLd.gtin = gtinStr;
      }
    }
    jsonLd.category = item.category || "Salud y Bienestar";
    jsonLd.brand = {
      "@type": "Brand",
      name: inferMedicalBrand({
        manufacturer: item.manufacturer,
        name: item.name,
        providerName: providerProfile?.displayName,
      }),
    };
  }

  const productRatingValue =
    productReviewsData.stats.totalReviews > 0
      ? productReviewsData.stats.averageRating
      : Number((item as any).averageRating || 0);
  const productReviewCount =
    productReviewsData.stats.totalReviews > 0
      ? productReviewsData.stats.totalReviews
      : Number((item as any).reviewCount || 0);

  if (productRatingValue > 0 && productReviewCount > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(productRatingValue).toFixed(1),
      reviewCount: productReviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (schemaType === "Product" && productReviewsData.reviews.length > 0) {
    jsonLd.review = productReviewsData.reviews.slice(0, 5).map((rev) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: rev.rating,
        bestRating: 5,
        worstRating: 1,
      },
      author: {
        "@type": "Person",
        name: "Comprador Verificado QuHealthy",
      },
      datePublished: rev.createdAt ? rev.createdAt.slice(0, 10) : undefined,
      reviewBody: rev.comment || "Compra verificada en QuHealthy.",
    }));
  }

  const matchedSupplyCategory =
    schemaType === "Product"
      ? getSupplyCategoryBySlug(
          matchProductToCategorySlug({
            name: item.name,
            description: item.description,
            category: item.category,
          })
        )
      : undefined;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: matchedSupplyCategory
      ? [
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
            name: matchedSupplyCategory.shortName,
            item: `https://www.quhealthy.org/es/insumos-medicos/${matchedSupplyCategory.slug}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: item.name,
            item: canonicalItemUrl,
          },
        ]
      : [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "en" ? "Home" : "Inicio",
            item: `https://www.quhealthy.org/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Marketplace",
            item: `https://www.quhealthy.org/${locale}/market`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: item.name,
            item: canonicalItemUrl,
          },
        ],
  };

  const isCourse = item.type === "COURSE";
  const isPackage = item.type === "PACKAGE";
  const isService = item.type === "SERVICE";
  const isProduct = item.type === "PRODUCT";

  // Solo mostrar especificaciones farmacéuticas si es un PRODUCTO real con datos de laboratorio
  const showPharmaTechSheet =
    isProduct &&
    (Boolean(item.manufacturer) ||
      Boolean(item.activeIngredient) ||
      Boolean(item.requiresPrescription));

  const comparePrice = item.compareAtPrice || 0;
  const currentPrice = item.price || 0;
  const hasDiscount = comparePrice > currentPrice;
  const discountPercent = hasDiscount
    ? Math.round(((comparePrice - currentPrice) / comparePrice) * 100)
    : 0;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([jsonLd, breadcrumbJsonLd]).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />
      <ItemViewTracker
        itemId={item.id ?? id}
        itemType={item.type}
        category={item.category}
        price={item.price}
        currency={currency}
        providerId={item.providerId}
      />

      <main className="min-h-screen bg-gray-50/40 dark:bg-[#070707] pt-28 pb-28 font-sans select-none selection:bg-emerald-100 dark:selection:bg-emerald-950/40">
        <div className="container mx-auto px-4 sm:px-6 md:px-10 max-w-6xl space-y-8">
          {/* ── Breadcrumbs ─────────────────────────────────────────── */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Link
              href={`/${locale}`}
              className="hover:text-emerald-600 transition-colors"
            >
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/${locale}/discover?type=${item.type}`}
              className="hover:text-emerald-600 transition-colors"
            >
              {isCourse
                ? "Cursos & Talleres"
                : isPackage
                ? "Paquetes de Salud"
                : isService
                ? "Consultas Médicas"
                : "Farmacia & Productos"}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            {matchedSupplyCategory ? (
              <Link
                href={`/es/insumos-medicos/${matchedSupplyCategory.slug}`}
                className="text-gray-500 hover:text-emerald-600 transition-colors truncate max-w-[180px]"
              >
                {matchedSupplyCategory.shortName}
              </Link>
            ) : (
              <span className="text-gray-400 truncate max-w-[150px]">
                {item.category || "General"}
              </span>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 dark:text-white truncate font-bold max-w-[200px]">
              {item.name}
            </span>
          </nav>

          {/* ── Guest Storefront Banner ─────────────────────────────── */}
          <GuestStorefrontBanner
            storeName={providerProfile?.displayName || "esta tienda"}
            slug={slug}
            brandColor={providerProfile?.primaryColor}
            type="product"
          />

          {/* ── Main Detail Grid ────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Columna Izquierda: Imagen del Ítem + Ficha de Confianza */}
            <div className="lg:col-span-6 space-y-6">
              <div className="w-full aspect-square rounded-3xl bg-white dark:bg-[#0f0f0f] relative flex items-center justify-center overflow-hidden border border-gray-200/80 dark:border-gray-800 shadow-md">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-300 dark:text-gray-700 space-y-2">
                    <TagIcon className="w-20 h-20 stroke-1" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      QuHealthy Marketplace
                    </span>
                  </div>
                )}

                {/* Badge de tipo de ítem */}
                <div className="absolute top-4 left-4 bg-white/95 dark:bg-[#121212]/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-xs font-extrabold text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs flex items-center gap-1.5">
                  {isCourse ? (
                    <>
                      <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Curso Digital</span>
                    </>
                  ) : isPackage ? (
                    <>
                      <Package className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Paquete de Salud</span>
                    </>
                  ) : isService ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Consulta / Servicio Clínico</span>
                    </>
                  ) : (
                    <>
                      <TagIcon className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Producto de Farmacia</span>
                    </>
                  )}
                </div>

                {hasDiscount && (
                  <div className="absolute top-4 right-4 bg-rose-600 text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-md flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>-{discountPercent}% OFF</span>
                  </div>
                )}
              </div>

              {/* Ficha de Confianza y Datos del Proveedor */}
              <ProviderTrustCard provider={providerProfile} locale={locale} />
            </div>

            {/* Columna Derecha: Información del Ítem, Precio y Acciones */}
            <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 p-6 sm:p-8 shadow-sm space-y-6">
              {/* Categoría, Modalidad & Duración */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold">
                  {item.category || "Salud y Bienestar"}
                </span>

                {isCourse && (
                  <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 text-xs font-bold flex items-center gap-1.5 border border-indigo-200 dark:border-indigo-800">
                    <Award className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Certificado con QR</span>
                  </span>
                )}

                {item.modality && (
                  <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-[#181818] text-gray-700 dark:text-gray-300 text-xs font-bold flex items-center gap-1.5">
                    {item.modality === "ONLINE" ? (
                      <Video className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                    <span>{item.modality === "ONLINE" ? "100% Online" : "Presencial en Consultorio"}</span>
                  </span>
                )}

                {item.durationMinutes && (
                  <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-[#181818] text-gray-700 dark:text-gray-300 text-xs font-bold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-500" />
                    <span>{item.durationMinutes} min</span>
                  </span>
                )}
              </div>

              {/* Título */}
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
                  {item.name}
                </h1>
                {providerProfile?.displayName && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/${locale}/store/${providerProfile.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/60 px-3 py-1 rounded-full hover:underline"
                    >
                      <span>
                        {isProduct
                          ? `Vendido y enviado por ${providerProfile.displayName}`
                          : `Impartido / Emitido por ${providerProfile.displayName}`}
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </Link>
                    {isProduct && (
                      <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                        vía QuHealthy Marketplace
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Tarjeta de Precio con Comparativa */}
              <div className="p-4 rounded-2xl bg-gray-50/90 dark:bg-[#121212] border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                    Precio Total Garantizado
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black font-mono text-gray-900 dark:text-white">
                      ${currentPrice.toFixed(2)}
                    </span>
                    <span className="text-xs font-bold text-gray-400 font-mono">
                      {(item as any).currency || "MXN"}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm font-bold text-gray-400 line-through font-mono">
                        ${comparePrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                {item.requiresEvaluation && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Requiere valoración</span>
                  </span>
                )}
              </div>

              {/* Descripción */}
              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed font-normal">
                <h3 className="text-xs font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">
                  Descripción General
                </h3>
                <p>{item.description || "Sin descripción detallada disponible."}</p>
              </div>

              {/* ── Especificaciones Farmacéuticas (ÚNICAMENTE si es PRODUCT) ── */}
              {showPharmaTechSheet && (
                <div className="p-4 rounded-2xl bg-gray-50/60 dark:bg-[#121212] border border-gray-100 dark:border-gray-800 space-y-2.5">
                  <h4 className="text-xs font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">
                    Ficha Técnica de Farmacia
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {item.manufacturer && (
                      <div>
                        <span className="text-gray-400 block text-[10px] font-bold uppercase">
                          Laboratorio / Fabricante
                        </span>
                        <span className="font-bold text-gray-800 dark:text-gray-200">
                          {item.manufacturer}
                        </span>
                      </div>
                    )}
                    {item.activeIngredient && (
                      <div>
                        <span className="text-gray-400 block text-[10px] font-bold uppercase">
                          Principio Activo
                        </span>
                        <span className="font-bold text-gray-800 dark:text-gray-200">
                          {item.activeIngredient}
                        </span>
                      </div>
                    )}
                    {item.requiresPrescription && (
                      <div className="col-span-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-900/60">
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>Requiere Receta Médica Certificada para Entrega</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── Botones de Compra Rápida & Carrito ────────────────── */}
              <div className="space-y-3 pt-2">
                <AddToCartButton
                  item={item}
                  providerName={providerProfile?.displayName}
                  providerSlug={providerProfile?.slug}
                  brandColor={providerProfile?.primaryColor}
                />

                <div className="flex items-center gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                  <ItemShareButton itemName={item.name} />
                  <SmartFavoriteButton
                    entityType={item.type as any}
                    entityId={item.id || 0}
                    brandColor={providerProfile?.primaryColor}
                  />
                </div>
              </div>

              {/* ── Garantía Médica / Marketplace QuHealthy ────────────────── */}
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
                {isProduct ? (
                  <>
                    <div className="flex items-start gap-2.5">
                      <Package className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-gray-800 dark:text-gray-200">
                          Entrega estimada: {providerProfile?.deliveryTimeMinDays ?? 2} a {providerProfile?.deliveryTimeMaxDays ?? 5} días hábiles
                        </strong>{" "}
                        · Empaque, envío y factura CFDI gestionados directamente por{" "}
                        <strong className="text-gray-800 dark:text-gray-200">
                          {providerProfile?.displayName || "el proveedor verificado"}
                        </strong>.
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        Devoluciones dentro de {providerProfile?.returnWindowDays ?? 7} días naturales según política del proveedor · QuHealthy protege tu pago como marketplace intermediario.
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Especialista verificado con Cédula Profesional SEP y NOM-004</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Transacción protegida con Stripe y Cifrado Bancario AES-256</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Secciones Especializadas por Tipo de Ítem ───────────── */}
          {isCourse && (
            <CourseDetailsSection
              item={item}
              providerName={providerProfile?.displayName}
            />
          )}

          {isPackage && <PackageDetailsSection item={item} />}

          {/* ── Reseñas Verificadas del Producto ────────────────────── */}
          <ProductReviewsSection
            itemName={item.name}
            providerName={providerProfile?.displayName}
            stats={{
              averageRating: productRatingValue,
              totalReviews: productReviewCount,
              verifiedReviewCount: productReviewsData.stats.verifiedReviewCount,
            }}
            reviews={productReviewsData.reviews}
          />

          {/* ── Preguntas Frecuentes & Garantías ─────────────────────── */}
          <MarketplaceFaqSection
            itemType={item.type}
            providerName={providerProfile?.displayName}
          />

          {/* ── Más del Especialista / Proveedor ────────────────────── */}
          <MoreFromProvider
            items={relatedItems}
            locale={locale}
            providerName={providerProfile?.displayName || "Proveedor"}
          />
        </div>

        {/* ── Barra Fija Flotante Inferior para Móviles ────────────── */}
        <StickyBottomBar
          item={item}
          providerName={providerProfile?.displayName}
          providerSlug={providerProfile?.slug}
          brandColor={providerProfile?.primaryColor}
        />
      </main>
    </>
  );
}
