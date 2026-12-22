import { NextResponse } from "next/server";
import {
  buildMarketItemUrl,
  escapeXml,
  fetchAllMarketplaceProducts,
  inferMedicalBrand,
  matchProductToCategorySlug,
  getSupplyCategoryBySlug,
} from "@/lib/seo/supply-categories";

export const revalidate = 1800; // Revalida cada 30 minutos

const BASE_URL = "https://www.quhealthy.org";
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`;

function sanitizeText(text: string | undefined, maxLen: number): string {
  if (!text) return "";
  const cleaned = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1).trimEnd()}…` : cleaned;
}

export async function GET() {
  const products = await fetchAllMarketplaceProducts(10);

  const itemsXml = products
    .filter((item) => item?.id && item?.name && typeof item.price === "number" && item.price > 0)
    .map((item) => {
      const sku = (item.sku || `QH-${item.id}`).trim();
      const mpn = (item.mpn || sku).trim();
      const brand = inferMedicalBrand(item);
      const currency = (item.currency || "MXN").toUpperCase();
      const price = Number(item.price).toFixed(2);
      const hasSale =
        typeof item.compareAtPrice === "number" && item.compareAtPrice > Number(item.price);
      const regularPrice = hasSale ? Number(item.compareAtPrice).toFixed(2) : price;
      const availability =
        typeof item.stockQuantity === "number" && item.stockQuantity <= 0
          ? "out_of_stock"
          : "in_stock";

      const title = sanitizeText(item.name, 150);
      const fallbackDesc = `Compra ${title} (${brand}) en México con envío asegurado, factura CFDI 4.0 y proveedor verificado en QuHealthy.`;
      const description = sanitizeText(
        item.description && item.description.trim().length >= 25
          ? `${item.description.trim()} Envío seguro en México y factura CFDI en QuHealthy.`
          : fallbackDesc,
        4900
      );

      const link = buildMarketItemUrl(item.id, item.name, BASE_URL);
      const imageLink =
        item.imageUrl && /^https?:\/\//i.test(item.imageUrl) ? item.imageUrl : DEFAULT_IMAGE;

      const catSlug = matchProductToCategorySlug(item);
      const catHub = getSupplyCategoryBySlug(catSlug);
      const productType = `Insumos Médicos > ${catHub?.shortName || item.category || "Material Clínico"}`;

      const cleanGtin = item.gtin ? String(item.gtin).replace(/\D/g, "") : "";
      const hasValidGtin = [8, 12, 13, 14].includes(cleanGtin.length);

      return [
        "    <item>",
        `      <g:id>${escapeXml(sku)}</g:id>`,
        `      <g:title>${escapeXml(title)}</g:title>`,
        `      <g:description>${escapeXml(description)}</g:description>`,
        `      <g:link>${escapeXml(link)}</g:link>`,
        `      <g:image_link>${escapeXml(imageLink)}</g:image_link>`,
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${regularPrice} ${currency}</g:price>`,
        hasSale ? `      <g:sale_price>${price} ${currency}</g:sale_price>` : null,
        `      <g:brand>${escapeXml(brand)}</g:brand>`,
        `      <g:mpn>${escapeXml(mpn)}</g:mpn>`,
        hasValidGtin ? `      <g:gtin>${escapeXml(cleanGtin)}</g:gtin>` : null,
        `      <g:identifier_exists>${hasValidGtin || Boolean(mpn && brand) ? "yes" : "no"}</g:identifier_exists>`,
        `      <g:condition>new</g:condition>`,
        `      <g:google_product_category>491</g:google_product_category>`,
        `      <g:product_type>${escapeXml(productType)}</g:product_type>`,
        `      <g:shipping>`,
        `        <g:country>MX</g:country>`,
        `        <g:service>Envío Nacional México</g:service>`,
        `        <g:price>0.00 ${currency}</g:price>`,
        `      </g:shipping>`,
        `      <g:return_policy_label>15_dias_mx</g:return_policy_label>`,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>QuHealthy Marketplace México — Insumos y Equipo Médico</title>
    <link>${BASE_URL}/es/insumos-medicos</link>
    <description>Catálogo oficial de insumos médicos, material quirúrgico y equipo biomédico de proveedores verificados en QuHealthy México.</description>
${itemsXml}
  </channel>
</rss>
`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
