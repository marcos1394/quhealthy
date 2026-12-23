import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { PaymentTerm, QuoteStatus, SupplierOrganization, SupplierQuote } from "@/types/supplier";

type JsPdfWithAutoTable = jsPDF & {
  lastAutoTable?: { finalY?: number };
};

export const PAYMENT_TERM_LABELS: Record<PaymentTerm, string> = {
  IMMEDIATE: "Contado / Inmediato",
  NET_15: "Crédito 15 días (NET 15)",
  NET_30: "Crédito 30 días (NET 30)",
  NET_60: "Crédito 60 días (NET 60)",
  FIFTY_FIFTY: "50% Anticipo / 50% Entrega",
  ON_DELIVERY: "Contra Entrega (COD)",
};

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  DRAFT: "Borrador",
  SENT: "Enviada",
  ACCEPTED: "Aceptada",
  REJECTED: "Rechazada",
  EXPIRED: "Vencida",
  CONVERTED_TO_PO: "Convertida a Orden",
};

export function formatPaymentTerm(term?: PaymentTerm | string): string {
  if (!term) return "Contado / Inmediato";
  return PAYMENT_TERM_LABELS[term as PaymentTerm] ?? term;
}

export function formatQuoteStatus(status?: QuoteStatus | string): string {
  if (!status) return "Borrador";
  return QUOTE_STATUS_LABELS[status as QuoteStatus] ?? status;
}

function formatMoney(amount?: number | null): string {
  return `$${Number(amount || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

async function loadImageAsBase64(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith("data:image/")) return url;
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateSupplierQuotePdf(
  quote: SupplierQuote,
  organization?: SupplierOrganization | null
): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  }) as JsPdfWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let currentY = 14;

  const accentColor: [number, number, number] = [5, 150, 105]; // Emerald 600 QuHealthy
  const indigoAccent: [number, number, number] = [79, 70, 229]; // Indigo 600
  const darkText: [number, number, number] = [15, 23, 42]; // Slate 900
  const mutedText: [number, number, number] = [100, 116, 139]; // Slate 500
  const lightBg: [number, number, number] = [248, 250, 252]; // Slate 50
  const borderGray: [number, number, number] = [226, 232, 240]; // Slate 200

  // 1. Top accent bar
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(0, 0, pageWidth, 4, "F");

  // 2. Supplier letterhead + folio box
  const brandName =
    organization?.brandName ||
    quote.organizationName ||
    organization?.legalName ||
    "Proveedor Verificado QuHealthy";
  const legalName =
    organization?.legalName && organization.legalName !== brandName
      ? organization.legalName
      : undefined;
  const supplierRfc = organization?.rfc || quote.organizationRfc;

  let logoBase64: string | null = null;
  if (organization?.logoUrl) {
    logoBase64 = await loadImageAsBase64(organization.logoUrl);
  }

  // Right folio box
  const boxWidth = 58;
  const boxHeight = 26;
  const boxX = pageWidth - margin - boxWidth;
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.roundedRect(boxX, currentY, boxWidth, boxHeight, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(indigoAccent[0], indigoAccent[1], indigoAccent[2]);
  doc.text("COTIZACIÓN FORMAL", boxX + boxWidth - 4, currentY + 5, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text(quote.quoteNumber || `QT-${quote.id}`, boxX + boxWidth - 4, currentY + 11, {
    align: "right",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  const issuedDate = quote.createdAt
    ? new Date(quote.createdAt).toLocaleDateString("es-MX")
    : new Date().toLocaleDateString("es-MX");
  doc.text(`Emisión: ${issuedDate}`, boxX + boxWidth - 4, currentY + 16, { align: "right" });
  if (quote.validUntil) {
    doc.text(`Vigencia: ${quote.validUntil}`, boxX + boxWidth - 4, currentY + 20, {
      align: "right",
    });
  }
  doc.text(
    `Estado: ${formatQuoteStatus(quote.status)}`,
    boxX + boxWidth - 4,
    currentY + 24,
    { align: "right" }
  );

  // Left supplier branding
  let textStartX = margin;
  if (logoBase64) {
    try {
      doc.addImage(logoBase64, "PNG", margin, currentY + 1, 18, 18);
      textStartX = margin + 21;
    } catch {
      // Ignore undecodable image
    }
  }

  const maxHeaderTextWidth = boxX - textStartX - 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text("PROPUESTA COMERCIAL • INSUMOS & EQUIPAMIENTO MÉDICO", textStartX, currentY + 4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  const splitBrand = doc.splitTextToSize(brandName, maxHeaderTextWidth);
  doc.text(splitBrand, textStartX, currentY + 10);

  let subInfoY = currentY + 10 + splitBrand.length * 4.8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);

  const fiscalParts: string[] = [];
  if (legalName) fiscalParts.push(legalName);
  if (supplierRfc) fiscalParts.push(`RFC: ${supplierRfc}`);
  if (fiscalParts.length > 0) {
    const splitFiscal = doc.splitTextToSize(fiscalParts.join("  |  "), maxHeaderTextWidth);
    doc.text(splitFiscal, textStartX, subInfoY);
    subInfoY += splitFiscal.length * 3.8;
  }

  doc.setFontSize(7.5);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  const mainWarehouse =
    organization?.warehouses?.find((w) => w.isMain) ?? organization?.warehouses?.[0];
  const locationText = mainWarehouse
    ? [mainWarehouse.city, mainWarehouse.state].filter(Boolean).join(", ")
    : undefined;
  const contactParts: string[] = [];
  if (organization?.contactPhone) contactParts.push(`Tel: ${organization.contactPhone}`);
  if (organization?.contactEmail) contactParts.push(organization.contactEmail);
  if (locationText) contactParts.push(locationText);
  if (organization?.website) contactParts.push(organization.website);

  if (contactParts.length > 0) {
    const splitContact = doc.splitTextToSize(contactParts.join("  •  "), maxHeaderTextWidth);
    doc.text(splitContact, textStartX, subInfoY);
    subInfoY += splitContact.length * 3.5;
  }

  currentY = Math.max(subInfoY + 4, currentY + boxHeight + 5);

  // Divider
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.setLineWidth(0.4);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 5;

  // 3. Buyer & Commercial Terms card
  const cardHeight = 24;
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.roundedRect(margin, currentY, pageWidth - margin * 2, cardHeight, 2, 2, "FD");

  // Column 1: Buyer
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  doc.text("CLIENTE / RAZÓN SOCIAL", margin + 4, currentY + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  const buyerTitle = quote.buyerOrganizationName || "Cliente";
  const splitBuyer = doc.splitTextToSize(buyerTitle, 95);
  doc.text(splitBuyer, margin + 4, currentY + 10.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  const buyerMeta: string[] = [];
  if (quote.buyerRfc) buyerMeta.push(`RFC: ${quote.buyerRfc}`);
  if (quote.buyerContactPhone) buyerMeta.push(`Tel: ${quote.buyerContactPhone}`);
  if (quote.buyerContactEmail) buyerMeta.push(quote.buyerContactEmail);
  doc.text(
    doc.splitTextToSize(buyerMeta.join("  •  ") || "Cotización directa", 98),
    margin + 4,
    currentY + 16.5
  );

  // Column 2: Commercial terms
  const col2X = margin + (pageWidth - margin * 2) * 0.6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  doc.text("CONDICIONES COMERCIALES", col2X, currentY + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text(`Pago: ${formatPaymentTerm(quote.paymentTerms)}`, col2X, currentY + 10.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  const leadTimeLabel = quote.deliveryLeadTimeDays
    ? `Tiempo de entrega: ${quote.deliveryLeadTimeDays} días hábiles`
    : "Tiempo de entrega: Por confirmar";
  doc.text(leadTimeLabel, col2X, currentY + 15.5);
  doc.text(`Moneda: ${quote.currency || "MXN"}`, col2X, currentY + 20);

  currentY += cardHeight + 6;

  // 4. Itemized Table
  const hasAnyDiscount = (quote.items || []).some((it) => Number(it.discountPercentage || 0) > 0);

  const tableHead = hasAnyDiscount
    ? [["SKU", "Descripción del Insumo", "Cant.", "P. Unitario", "Desc.", "Importe"]]
    : [["SKU", "Descripción del Insumo", "Cant.", "P. Unitario", "Importe"]];

  const tableBody = (quote.items || []).map((it) => {
    const baseCols = [
      it.sku || "—",
      it.productName || "Insumo médico",
      String(it.quantity ?? 1),
      formatMoney(it.unitPrice),
    ];
    if (hasAnyDiscount) {
      baseCols.push(
        Number(it.discountPercentage || 0) > 0 ? `${Number(it.discountPercentage)}%` : "—"
      );
    }
    baseCols.push(formatMoney(it.totalPrice));
    return baseCols;
  });

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    head: tableHead,
    body: tableBody,
    theme: "plain",
    headStyles: {
      fillColor: lightBg,
      textColor: [51, 65, 85],
      fontStyle: "bold",
      fontSize: 7.5,
      halign: "left",
    },
    bodyStyles: {
      fontSize: 8,
      textColor: darkText,
    },
    columnStyles: hasAnyDiscount
      ? {
          0: { cellWidth: 24, fontSize: 7, textColor: mutedText },
          1: { cellWidth: "auto" },
          2: { cellWidth: 14, halign: "center" },
          3: { cellWidth: 27, halign: "right" },
          4: { cellWidth: 16, halign: "center" },
          5: { cellWidth: 28, halign: "right", fontStyle: "bold" },
        }
      : {
          0: { cellWidth: 26, fontSize: 7, textColor: mutedText },
          1: { cellWidth: "auto" },
          2: { cellWidth: 16, halign: "center" },
          3: { cellWidth: 30, halign: "right" },
          4: { cellWidth: 30, halign: "right", fontStyle: "bold" },
        },
    styles: {
      lineColor: borderGray,
      lineWidth: 0.2,
      cellPadding: 2.6,
    },
  });

  currentY = (doc.lastAutoTable?.finalY ?? currentY + 20) + 6;

  // Ensure space for totals + notes
  if (currentY > pageHeight - 68) {
    doc.addPage();
    currentY = 18;
  }

  // 5. Notes & Financial Summary Box
  const summaryBoxWidth = 74;
  const summaryBoxHeight = 35;
  const summaryBoxX = pageWidth - margin - summaryBoxWidth;
  const notesWidth = summaryBoxX - margin - 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text("OBSERVACIONES Y CONDICIONES", margin, currentY + 4);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  const notesText =
    quote.notes ||
    "Precios expresados en MXN. Sujetos a disponibilidad de inventario al momento de confirmar pedido.";
  const splitNotes = doc.splitTextToSize(notesText, notesWidth);
  doc.text(splitNotes, margin, currentY + 9);

  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.roundedRect(summaryBoxX, currentY, summaryBoxWidth, summaryBoxHeight, 2, 2, "FD");

  let sumY = currentY + 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  doc.text("Subtotal:", summaryBoxX + 4, sumY);
  doc.text(formatMoney(quote.subtotal), summaryBoxX + summaryBoxWidth - 4, sumY, {
    align: "right",
  });

  sumY += 5;
  doc.text("IVA (16%):", summaryBoxX + 4, sumY);
  doc.text(formatMoney(quote.taxAmount), summaryBoxX + summaryBoxWidth - 4, sumY, {
    align: "right",
  });

  sumY += 5;
  doc.text("Flete / Envío:", summaryBoxX + 4, sumY);
  doc.text(
    Number(quote.shippingAmount || 0) > 0 ? formatMoney(quote.shippingAmount) : "Sin costo",
    summaryBoxX + summaryBoxWidth - 4,
    sumY,
    { align: "right" }
  );

  sumY += 3.5;
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.line(summaryBoxX + 4, sumY, summaryBoxX + summaryBoxWidth - 4, sumY);

  sumY += 6.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text("TOTAL:", summaryBoxX + 4, sumY);

  doc.setFontSize(11);
  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text(
    `${formatMoney(quote.total)} ${quote.currency || "MXN"}`,
    summaryBoxX + summaryBoxWidth - 4,
    sumY,
    { align: "right" }
  );

  // 6. Signature & Verified Footer
  const footerY = pageHeight - 28;
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.line(margin, footerY, pageWidth - margin, footerY);

  doc.setDrawColor(148, 163, 184);
  doc.line(pageWidth - margin - 58, footerY + 12, pageWidth - margin, footerY + 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  doc.text("Firma / Sello de Aceptación del Cliente", pageWidth - margin - 29, footerY + 16, {
    align: "center",
  });

  doc.text(
    `Emitido por ${brandName} a través de QuHealthy • Plataforma Médica Verificada`,
    margin,
    footerY + 16
  );

  const safeFolio = (quote.quoteNumber || `QT-${quote.id}`).replace(/[^a-zA-Z0-9_-]/g, "_");
  doc.save(`Cotizacion_${safeFolio}.pdf`);
}

export function buildSupplierQuoteWhatsAppUrl(
  quote: SupplierQuote,
  organization?: SupplierOrganization | null
): string {
  const brand =
    organization?.brandName || quote.organizationName || organization?.legalName || "nuestro equipo";
  const itemsPreview = (quote.items || [])
    .slice(0, 5)
    .map((it) => `• ${it.quantity}x ${it.productName} (${formatMoney(it.totalPrice)})`)
    .join("\n");
  const extraCount = (quote.items?.length || 0) > 5 ? `\n...y ${(quote.items?.length || 0) - 5} partidas más.` : "";

  const text = [
    `Hola${quote.buyerOrganizationName ? ` ${quote.buyerOrganizationName}` : ""},`,
    `Te compartimos la cotización formal *${quote.quoteNumber}* de *${brand}*:`,
    "",
    itemsPreview + extraCount,
    "",
    `*Total (IVA inc.):* ${formatMoney(quote.total)} ${quote.currency || "MXN"}`,
    `*Condiciones:* ${formatPaymentTerm(quote.paymentTerms)}`,
    quote.validUntil ? `*Vigencia:* ${quote.validUntil}` : "",
    "",
    "Quedamos atentos para confirmar tu pedido.",
  ]
    .filter(Boolean)
    .join("\n");

  const digits = (quote.buyerContactPhone || "").replace(/\D/g, "");
  const phonePrefix = digits.length === 10 ? `52${digits}` : digits;
  const base = phonePrefix ? `https://wa.me/${phonePrefix}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}
