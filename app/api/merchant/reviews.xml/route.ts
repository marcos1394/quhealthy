import { NextResponse } from "next/server";
import {
  buildMarketItemUrl,
  escapeXml,
  fetchAllMarketplaceProducts,
  inferMedicalBrand,
} from "@/lib/seo/supply-categories";

export const revalidate = 1800; // Revalida cada 30 minutos

const BASE_URL = "https://www.quhealthy.org";

interface PublicFeedReview {
  id: number;
  productId?: number;
  rating: number;
  comment?: string;
  isVerified?: boolean;
  verified?: boolean;
  createdAt?: string;
}

async function fetchApprovedProductReviews(): Promise<PublicFeedReview[]> {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "https://api.quhealthy.org").replace(/\/$/, "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${apiUrl}/api/reviews/public/products/feed`, {
      signal: controller.signal,
      next: { revalidate: 1800 },
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; QuHealthy/1.0; +Next.js Server)",
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("[MerchantReviewsFeed] Error fetching product reviews:", err);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function toIsoTimestamp(raw?: string): string {
  if (!raw) return new Date().toISOString();
  const hasTz = /(Z|[+-]\d{2}(:\d{2})?)$/.test(raw);
  const d = new Date(hasTz ? raw : `${raw}Z`);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

export async function GET() {
  const [reviews, products] = await Promise.all([
    fetchApprovedProductReviews(),
    fetchAllMarketplaceProducts(10),
  ]);

  const productById = new Map(products.map((p) => [p.id, p]));

  const reviewsXml = reviews
    .filter((rev) => rev?.id && rev?.productId && rev?.rating >= 1 && rev?.rating <= 5)
    .map((rev) => {
      const product = productById.get(Number(rev.productId));
      const productName = product?.name || `Producto QuHealthy #${rev.productId}`;
      const productUrl = buildMarketItemUrl(rev.productId!, productName, BASE_URL);
      const sku = (product?.sku || `QH-${rev.productId}`).trim();
      const mpn = (product?.mpn || sku).trim();
      const brand = inferMedicalBrand(product || {});
      const cleanGtin = product?.gtin ? String(product.gtin).replace(/\D/g, "") : "";
      const hasValidGtin = [8, 12, 13, 14].includes(cleanGtin.length);
      const content = (rev.comment || "Compra verificada en QuHealthy.").trim();

      return [
        "    <review>",
        `      <review_id>qh-rev-${rev.id}</review_id>`,
        "      <reviewer>",
        "        <name is_anonymous=\"true\">Comprador Verificado QuHealthy</name>",
        "      </reviewer>",
        `      <review_timestamp>${escapeXml(toIsoTimestamp(rev.createdAt))}</review_timestamp>`,
        `      <content>${escapeXml(content)}</content>`,
        `      <review_url type="singleton">${escapeXml(`${productUrl}#resenas-producto`)}</review_url>`,
        "      <ratings>",
        `        <overall min="1" max="5">${rev.rating}</overall>`,
        "      </ratings>",
        "      <products>",
        "        <product>",
        "          <product_ids>",
        hasValidGtin ? `            <gtins><gtin>${escapeXml(cleanGtin)}</gtin></gtins>` : null,
        `            <mpns><mpn>${escapeXml(mpn)}</mpn></mpns>`,
        `            <skus><sku>${escapeXml(sku)}</sku></skus>`,
        `            <brands><brand>${escapeXml(brand)}</brand></brands>`,
        "          </product_ids>",
        `          <product_name>${escapeXml(productName)}</product_name>`,
        `          <product_url>${escapeXml(productUrl)}</product_url>`,
        "        </product>",
        "      </products>",
        "      <collection_method>post_fulfillment</collection_method>",
        "    </review>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:vc="http://www.w3.org/2007/XMLSchema-versioning"
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
      xsi:noNamespaceSchemaLocation="http://www.google.com/shopping/reviews/schema/product/2.3/product_reviews.xsd">
  <version>2.3</version>
  <publisher>
    <name>QuHealthy</name>
    <favicon>${BASE_URL}/favicon.ico</favicon>
  </publisher>
  <reviews>
${reviewsXml}
  </reviews>
</feed>
`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
