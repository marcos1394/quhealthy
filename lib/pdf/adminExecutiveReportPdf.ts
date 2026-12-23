import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type {
  PlatformExecutiveReportDTO,
  UnitEconomicsDTO,
} from "@/services/admin.service";

type JsPdfWithAutoTable = jsPDF & {
  lastAutoTable?: { finalY?: number };
};

type Rgb = [number, number, number];

const COLORS = {
  emerald: [5, 150, 105] as Rgb,
  emeraldSoft: [236, 253, 245] as Rgb,
  indigo: [79, 70, 229] as Rgb,
  indigoSoft: [238, 242, 255] as Rgb,
  sky: [2, 132, 199] as Rgb,
  amber: [217, 119, 6] as Rgb,
  amberSoft: [255, 251, 235] as Rgb,
  rose: [225, 29, 72] as Rgb,
  roseSoft: [255, 241, 242] as Rgb,
  slate900: [15, 23, 42] as Rgb,
  slate700: [51, 65, 85] as Rgb,
  slate500: [100, 116, 139] as Rgb,
  slate200: [226, 232, 240] as Rgb,
  slate50: [248, 250, 252] as Rgb,
  white: [255, 255, 255] as Rgb,
};

function fmtMxn(val?: number | null): string {
  return `$${Number(val || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} MXN`;
}

function fmtInt(val?: number | null): string {
  return Number(val || 0).toLocaleString("es-MX");
}

function fmtPct(val?: number | null): string {
  return `${Number(val || 0).toFixed(1)}%`;
}

function fmtDelta(val?: number | null): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "";
  const sign = val > 0 ? "+" : "";
  return `${sign}${val.toFixed(1)}%`;
}

function safeStr(val?: string | null, fallback = "—"): string {
  if (!val || !val.trim()) return fallback;
  return val.trim();
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

function fillRgb(doc: JsPdfWithAutoTable, c: Rgb): void {
  doc.setFillColor(c[0], c[1], c[2]);
}

function drawRgb(doc: JsPdfWithAutoTable, c: Rgb): void {
  doc.setDrawColor(c[0], c[1], c[2]);
}

function textRgb(doc: JsPdfWithAutoTable, c: Rgb): void {
  doc.setTextColor(c[0], c[1], c[2]);
}

function drawSectionHeader(
  doc: JsPdfWithAutoTable,
  margin: number,
  y: number,
  eyebrow: string,
  title: string,
  accent: Rgb = COLORS.emerald
): number {
  fillRgb(doc, accent);
  doc.rect(margin, y, 2.2, 9.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  textRgb(doc, accent);
  doc.text(eyebrow.toUpperCase(), margin + 4.5, y + 3.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  textRgb(doc, COLORS.slate900);
  doc.text(title, margin + 4.5, y + 8.5);

  return y + 13;
}

function ensurePageSpace(
  doc: JsPdfWithAutoTable,
  currentY: number,
  neededHeight: number
): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (currentY + neededHeight > pageHeight - 18) {
    doc.addPage();
    return 18;
  }
  return currentY;
}

interface FunnelStage {
  stage: string;
  count: number;
  pctOfTotal: number;
  stepConversionPct: number;
  dropoffFromPrev: number;
}

function drawVisualFunnel(
  doc: JsPdfWithAutoTable,
  margin: number,
  startY: number,
  title: string,
  subtitle: string,
  stages: FunnelStage[],
  barColor: Rgb
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - margin * 2;
  const rowHeight = 8.2;
  const cardHeight = 14 + stages.length * rowHeight + 4;
  const y = ensurePageSpace(doc, startY, cardHeight + 4);

  // Outer card
  fillRgb(doc, COLORS.white);
  drawRgb(doc, COLORS.slate200);
  doc.roundedRect(margin, y, contentWidth, cardHeight, 2.5, 2.5, "FD");

  // Card header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  textRgb(doc, COLORS.slate900);
  doc.text(title, margin + 4, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  textRgb(doc, COLORS.slate500);
  doc.text(subtitle, margin + 4, y + 10.2);

  let rowY = y + 14.5;
  const labelW = 54;
  const barX = margin + 4 + labelW;
  const metricsW = 54;
  const maxBarW = contentWidth - 8 - labelW - metricsW;
  const baseMax = Math.max(1, stages[0]?.count ?? 1);

  for (let i = 0; i < stages.length; i++) {
    const st = stages[i];
    const ratio = Math.min(1, Math.max(0, st.count / baseMax));
    const barW = Math.max(st.count > 0 ? 3 : 0, maxBarW * ratio);

    // Stage label
    doc.setFont("helvetica", i === 0 ? "bold" : "normal");
    doc.setFontSize(7.5);
    textRgb(doc, COLORS.slate700);
    doc.text(truncate(st.stage, 32), margin + 4, rowY + 4.2);

    // Track background
    fillRgb(doc, COLORS.slate50);
    doc.roundedRect(barX, rowY + 0.8, maxBarW, 4.8, 1.2, 1.2, "F");

    // Filled bar
    if (barW > 0) {
      fillRgb(doc, barColor);
      doc.roundedRect(barX, rowY + 0.8, barW, 4.8, 1.2, 1.2, "F");
    }

    // Metrics right side
    const metricsX = barX + maxBarW + 3;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    textRgb(doc, COLORS.slate900);
    doc.text(`${fmtInt(st.count)} (${fmtPct(st.pctOfTotal)})`, metricsX, rowY + 4.2);

    // Dropoff callout pill
    if (i > 0 && st.dropoffFromPrev > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.6);
      textRgb(doc, COLORS.rose);
      doc.text(
        `-${fmtInt(st.dropoffFromPrev)} aquí`,
        margin + contentWidth - 4,
        rowY + 4.2,
        { align: "right" }
      );
    } else if (i > 0) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.6);
      textRgb(doc, COLORS.emerald);
      doc.text("Sin caída", margin + contentWidth - 4, rowY + 4.2, { align: "right" });
    }

    rowY += rowHeight;
  }

  return y + cardHeight + 5;
}

interface ExecutiveAlert {
  severity: "CRÍTICO" | "ALTO" | "OPORTUNIDAD" | "INFO";
  title: string;
  detail: string;
}

function buildExecutiveAlerts(
  report: PlatformExecutiveReportDTO,
  medicalFunnel: FunnelStage[],
  consumerFunnel: FunnelStage[]
): ExecutiveAlert[] {
  const alerts: ExecutiveAlert[] = [];
  const s = report.summary;
  const gsc = report.growth?.searchConsole;
  const ga4 = report.growth?.ga4;

  // 1. Biggest bottleneck in medical funnel
  let worstMed: FunnelStage | null = null;
  for (let i = 1; i < medicalFunnel.length; i++) {
    if (!worstMed || medicalFunnel[i].dropoffFromPrev > worstMed.dropoffFromPrev) {
      worstMed = medicalFunnel[i];
    }
  }
  if (worstMed && worstMed.dropoffFromPrev > 0) {
    alerts.push({
      severity: "CRÍTICO",
      title: `Mayor fuga en médicos: "${worstMed.stage}" (-${worstMed.dropoffFromPrev} cuentas)`,
      detail: `Es el punto donde más profesionales se detienen antes de activar su consulta o tienda. Priorizar recordatorios y acompañamiento en este paso.`,
    });
  }

  // 2. Abandoned checkouts
  if (s.pendingOrdersCount > 0) {
    alerts.push({
      severity: "ALTO",
      title: `${fmtInt(s.pendingOrdersCount)} carritos abandonados en Stripe (${fmtMxn(s.pendingOrdersAmount)})`,
      detail: `Compradores llegaron a pasarela de pago pero no finalizaron. Dar seguimiento por WhatsApp o correo de recuperación con el enlace del producto.`,
    });
  }

  // 3. AI discovery pulse
  const aiList = ga4?.aiReferrals ?? [];
  const aiSessions = aiList.reduce((acc, r) => acc + (r.sessions || 0), 0);
  if (aiSessions > 0) {
    const names = aiList.slice(0, 3).map((r) => r.source).join(", ");
    alerts.push({
      severity: "OPORTUNIDAD",
      title: `Tráfico verificado desde IAs: ${fmtInt(aiSessions)} sesiones (${names})`,
      detail: `Asistentes de IA ya recomiendan QuHealthy. Mantener Schema JSON-LD, precios visibles en MXN y fichas técnicas para escalar citaciones GEO.`,
    });
  } else {
    alerts.push({
      severity: "OPORTUNIDAD",
      title: `Aún sin tráfico atribuible a IAs (ChatGPT / Perplexity / Gemini)`,
      detail: `Oportunidad clave de GEO: enriquecer artículos del blog y fichas de insumos con preguntas frecuentes y datos estructurados para ser citados por IAs.`,
    });
  }

  // 4. SEO Quick Wins
  const quickWins = gsc?.quickWinQueries ?? [];
  if (quickWins.length > 0) {
    const estClicks = quickWins.reduce((a, q) => a + (q.estimatedExtraClicks || 0), 0);
    alerts.push({
      severity: "OPORTUNIDAD",
      title: `${quickWins.length} palabras clave listas para subir a Top 3 (+${fmtInt(estClicks)} clics/mes est.)`,
      detail: `Términos como "${quickWins[0].query}" ya aparecen en Google (pos. ${quickWins[0].position}). Optimizar títulos con precio MXN y reseñas eleva el CTR.`,
    });
  }

  // 5. Expired subscriptions or consumer conversion
  if (s.expiredActiveSubscriptions > 0) {
    alerts.push({
      severity: "ALTO",
      title: `${fmtInt(s.expiredActiveSubscriptions)} suscripciones marcadas ACTIVE pero con periodo vencido`,
      detail: `Revisar renovación de cobranza en Stripe/MercadoPago para evitar fuga de ingresos recurrentes.`,
    });
  } else if (consumerFunnel.length >= 4 && consumerFunnel[0].count > 0) {
    const paidRate = consumerFunnel[3]?.pctOfTotal ?? 0;
    alerts.push({
      severity: "INFO",
      title: `Conversión paciente registrado a pago: ${fmtPct(paidRate)}`,
      detail: `${fmtInt(consumerFunnel[3]?.count)} de ${fmtInt(consumerFunnel[0].count)} pacientes registrados han concretado una compra o cita pagada.`,
    });
  }

  return alerts.slice(0, 5);
}

/**
 * Fallback client-side funnel builder if backend hasn't populated `report.funnels` yet.
 */
function resolveFunnels(report: PlatformExecutiveReportDTO) {
  if (report.funnels) {
    return report.funnels;
  }
  const s = report.summary;
  const makeStages = (pairs: Array<[string, number]>): FunnelStage[] => {
    const base = Math.max(0, pairs[0]?.[1] ?? 0);
    let prev = base;
    return pairs.map(([stage, count], idx) => {
      const pctOfTotal = base > 0 ? Math.round((count / base) * 1000) / 10 : 0;
      const stepConversionPct =
        idx === 0 ? (base > 0 ? 100 : 0) : prev > 0 ? Math.round((count / prev) * 1000) / 10 : 0;
      const dropoffFromPrev = idx === 0 ? 0 : Math.max(0, prev - count);
      prev = count;
      return { stage, count, pctOfTotal, stepConversionPct, dropoffFromPrev };
    });
  };

  return {
    medicalProvidersFunnel: makeStages([
      ["1. Registrados", s.totalProviders],
      ["2. Correo Verificado", s.verifiedProviders],
      ["3. Onboarding / KYC Aprobado", s.onboardingApprovedProviders],
      ["4. Tienda Creada", s.storesCreated],
      ["5. Catálogo Activo", s.providersWithCatalog],
      ["6. Stripe Connect Listo", s.providersWithStripeConnect],
    ]),
    suppliersFunnel: makeStages([
      ["1. Organizaciones Registradas", s.totalSuppliers],
      [
        "2. Verificados (KYC)",
        report.suppliers.filter((x) => x.status === "VERIFIED").length,
      ],
      [
        "3. Catálogo Publicado",
        report.suppliers.filter((x) => x.productsCount > 0).length,
      ],
    ]),
    consumerSalesFunnel: makeStages([
      ["1. Pacientes / Compradores", s.totalConsumers],
      ["2. Correo Verificado", s.verifiedConsumers],
      [
        "3. Iniciaron Compra o Cita",
        report.consumers.filter((c) => c.ordersCount > 0 || c.appointmentsCount > 0).length,
      ],
      [
        "4. Pago / Reserva Completada",
        report.consumers.filter((c) => c.paidOrdersTotal > 0 || c.appointmentsCount > 0).length,
      ],
    ]),
    topStuckAccounts: [],
  };
}

/**
 * Genera y descarga el Reporte Ejecutivo Visual de QuHealthy en formato PDF A4.
 */
export async function exportPlatformExecutiveReportPdf(
  report: PlatformExecutiveReportDTO,
  economics?: UnitEconomicsDTO | null
): Promise<string> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  }) as JsPdfWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const s = report.summary;
  const gsc = report.growth?.searchConsole;
  const ga4 = report.growth?.ga4;
  const funnels = resolveFunnels(report);
  const todayLabel = new Date(report.generatedAt || Date.now()).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "2-digit",
  });

  // ============================================================================
  // PÁGINA 1: PORTADA EJECUTIVA, KPIs CLAVE & DIAGNÓSTICO DE DIRECCIÓN
  // ============================================================================
  fillRgb(doc, COLORS.slate900);
  doc.rect(0, 0, pageWidth, 34, "F");

  fillRgb(doc, COLORS.emerald);
  doc.rect(0, 34, pageWidth, 1.8, "F");

  // Brand badge
  fillRgb(doc, COLORS.emerald);
  doc.roundedRect(margin, 8, 9, 9, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  textRgb(doc, COLORS.white);
  doc.text("Q", margin + 4.5, 14.3, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(110, 231, 183);
  doc.text("QUHEALTHY · COMMAND CENTER EJECUTIVO", margin + 12, 11.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  textRgb(doc, COLORS.white);
  doc.text("Reporte Ejecutivo de Plataforma & Crecimiento", margin + 12, 18.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Ventana SEO/GA4: Últimos ${report.periodDays} días  •  Emisión: ${todayLabel}  •  Datos en vivo (BD + GSC + GA4 + GCP)`,
    margin + 12,
    24.5
  );

  let y = 42;

  // KPI Grid 4x2
  y = drawSectionHeader(doc, margin, y, "Pulso General", "Indicadores Clave de Negocio (KPIs)");

  const gcpNet = s.gcpBillingConnected
    ? Number(s.gcpCurrentMonthNetMxn || 0)
    : Number(economics?.cloudCosts || 0);

  const kpiCards: Array<{
    label: string;
    value: string;
    sub: string;
    accent: Rgb;
  }> = [
    {
      label: "PACIENTES / COMPRADORES",
      value: fmtInt(s.totalConsumers),
      sub: `${fmtInt(s.verifiedConsumers)} correo verificado`,
      accent: COLORS.emerald,
    },
    {
      label: "MÉDICOS & PROVEEDORES",
      value: fmtInt(s.totalProviders),
      sub: `${fmtInt(s.storesVisible)} visibles · ${fmtInt(s.onboardingApprovedProviders)} KYC OK`,
      accent: COLORS.indigo,
    },
    {
      label: "PROVEEDORES INSUMOS",
      value: fmtInt(s.totalSuppliers),
      sub: `${fmtInt(s.activeCatalogItems)} ítems activos en catálogo`,
      accent: COLORS.sky,
    },
    {
      label: "GMV MARKETPLACE PAGADO",
      value: fmtMxn(s.paidOrdersGmv),
      sub: `${fmtInt(s.paidOrdersCount)} órdenes · ${fmtInt(s.totalAppointments)} citas`,
      accent: COLORS.emerald,
    },
    {
      label: "CARRITOS ABANDONADOS",
      value: fmtMxn(s.pendingOrdersAmount),
      sub: `${fmtInt(s.pendingOrdersCount)} intentos sin finalizar pago`,
      accent: COLORS.amber,
    },
    {
      label: `TRÁFICO WEB GA4 (${report.periodDays}D)`,
      value: ga4?.connected ? fmtInt(ga4.totals?.activeUsers) : "N/D",
      sub: ga4?.connected
        ? `${fmtInt(ga4.totals?.sessions)} sesiones ${fmtDelta(ga4.sessionsDeltaPct)}`
        : "GA4 no conectado",
      accent: COLORS.indigo,
    },
    {
      label: `GOOGLE SEARCH (${report.periodDays}D)`,
      value: gsc?.connected ? `${fmtInt(gsc.totals?.clicks)} clics` : "N/D",
      sub: gsc?.connected
        ? `${fmtInt(gsc.totals?.impressions)} imp. · Pos. ${gsc.totals?.avgPosition?.toFixed(1) ?? "—"}`
        : "GSC no conectado",
      accent: COLORS.sky,
    },
    {
      label: "COSTO NETO GCP (MES)",
      value: fmtMxn(gcpNet),
      sub: `${fmtInt(s.activeSubscriptions)} planes activos · ${fmtInt(s.trialingSubscriptions)} prueba`,
      accent: COLORS.rose,
    },
  ];

  const cardGap = 3.5;
  const cardW = (contentWidth - cardGap * 3) / 4;
  const cardH = 22;

  for (let idx = 0; idx < kpiCards.length; idx++) {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const cx = margin + col * (cardW + cardGap);
    const cy = y + row * (cardH + cardGap);
    const kpi = kpiCards[idx];

    fillRgb(doc, COLORS.slate50);
    drawRgb(doc, COLORS.slate200);
    doc.roundedRect(cx, cy, cardW, cardH, 2, 2, "FD");

    fillRgb(doc, kpi.accent);
    doc.rect(cx, cy + 2, 1.5, cardH - 4, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.2);
    textRgb(doc, COLORS.slate500);
    doc.text(kpi.label, cx + 3.5, cy + 5.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    textRgb(doc, COLORS.slate900);
    doc.text(truncate(kpi.value, 18), cx + 3.5, cy + 12.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.4);
    textRgb(doc, COLORS.slate500);
    doc.text(truncate(kpi.sub, 28), cx + 3.5, cy + 18);
  }

  y += cardH * 2 + cardGap + 8;

  // Diagnóstico Ejecutivo Automático
  y = drawSectionHeader(
    doc,
    margin,
    y,
    "Prioridades de Dirección",
    "Diagnóstico Ejecutivo & Acciones Recomendadas",
    COLORS.indigo
  );

  const alerts = buildExecutiveAlerts(
    report,
    funnels.medicalProvidersFunnel,
    funnels.consumerSalesFunnel
  );

  for (const alert of alerts) {
    const bg: Rgb =
      alert.severity === "CRÍTICO"
        ? COLORS.roseSoft
        : alert.severity === "ALTO"
        ? COLORS.amberSoft
        : alert.severity === "OPORTUNIDAD"
        ? COLORS.emeraldSoft
        : COLORS.indigoSoft;
    const badgeColor: Rgb =
      alert.severity === "CRÍTICO"
        ? COLORS.rose
        : alert.severity === "ALTO"
        ? COLORS.amber
        : alert.severity === "OPORTUNIDAD"
        ? COLORS.emerald
        : COLORS.indigo;

    const detailLines = doc.splitTextToSize(alert.detail, contentWidth - 10);
    const boxH = 10 + detailLines.length * 3.6;
    y = ensurePageSpace(doc, y, boxH + 3);

    fillRgb(doc, bg);
    drawRgb(doc, COLORS.slate200);
    doc.roundedRect(margin, y, contentWidth, boxH, 2, 2, "FD");

    fillRgb(doc, badgeColor);
    doc.roundedRect(margin + 3, y + 2.5, 22, 4.5, 1, 1, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.3);
    textRgb(doc, COLORS.white);
    doc.text(alert.severity, margin + 14, y + 5.7, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    textRgb(doc, COLORS.slate900);
    doc.text(truncate(alert.title, 78), margin + 27.5, y + 5.8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.4);
    textRgb(doc, COLORS.slate700);
    doc.text(detailLines, margin + 4, y + 10.6);

    y += boxH + 2.8;
  }

  // ============================================================================
  // PÁGINA 2: FUNNELS DE VENTAS & ACTIVACIÓN (¿DÓNDE SE QUEDAN?)
  // ============================================================================
  doc.addPage();
  y = 18;
  y = drawSectionHeader(
    doc,
    margin,
    y,
    "Conversión & Fugas",
    "Embudos de Ventas y Activación (¿Dónde se quedan?)",
    COLORS.emerald
  );

  y = drawVisualFunnel(
    doc,
    margin,
    y,
    "1. Funnel de Proveedores Médicos y Especialistas",
    "Trayectoria desde el registro hasta activar cobros y generar citas o ventas",
    funnels.medicalProvidersFunnel,
    COLORS.indigo
  );

  y = drawVisualFunnel(
    doc,
    margin,
    y,
    "2. Funnel de Proveedores de Insumos Médicos (B2B / Marketplace)",
    "Avance de organizaciones desde alta hasta verificación KYC, catálogo y ventas",
    funnels.suppliersFunnel,
    COLORS.sky
  );

  y = drawVisualFunnel(
    doc,
    margin,
    y,
    "3. Funnel de Ventas — Pacientes y Compradores",
    "Conversión desde registro hasta inicio de checkout y pago confirmado",
    funnels.consumerSalesFunnel,
    COLORS.emerald
  );

  // Tabla: Cuentas atascadas y carritos abandonados
  if (funnels.topStuckAccounts && funnels.topStuckAccounts.length > 0) {
    y = ensurePageSpace(doc, y, 42);
    y = drawSectionHeader(
      doc,
      margin,
      y,
      "Seguimiento Comercial",
      "Cuentas Atascadas y Carritos Abandonados Prioritarios",
      COLORS.rose
    );

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Segmento", "Nombre / Empresa", "Contacto", "Dónde se quedó", "Detalle"]],
      body: funnels.topStuckAccounts.slice(0, 14).map((a) => [
        safeStr(a.segment),
        truncate(safeStr(a.name), 28),
        truncate([a.email, a.phone].filter(Boolean).join(" · ") || "—", 32),
        truncate(safeStr(a.stuckStage), 28),
        truncate(safeStr(a.detail), 26),
      ]),
      theme: "striped",
      headStyles: {
        fillColor: COLORS.slate900,
        textColor: COLORS.white,
        fontSize: 7.2,
        fontStyle: "bold",
      },
      bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
      styles: { cellPadding: 2, lineColor: COLORS.slate200, lineWidth: 0.15 },
    });
  }

  // ============================================================================
  // PÁGINA 3: ADQUISICIÓN — IAs, BUSCADORES, NAVEGADORES Y FUENTES
  // ============================================================================
  doc.addPage();
  y = 18;
  y = drawSectionHeader(
    doc,
    margin,
    y,
    "Adquisición & Atribución",
    `Cómo Llegan a QuHealthy: IAs, Buscadores y Navegadores (${report.periodDays} días)`,
    COLORS.indigo
  );

  // Visual distribution bars by category (IA, Buscadores, Redes, Directo, Referidos)
  const buckets = ga4?.acquisitionBuckets ?? [];
  if (buckets.length > 0) {
    const bucketCardH = 13 + buckets.length * 8 + 4;
    fillRgb(doc, COLORS.white);
    drawRgb(doc, COLORS.slate200);
    doc.roundedRect(margin, y, contentWidth, bucketCardH, 2.5, 2.5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.2);
    textRgb(doc, COLORS.slate900);
    doc.text("Distribución de Sesiones por Tipo de Origen (GA4)", margin + 4, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    textRgb(doc, COLORS.slate500);
    doc.text(
      "Clasificación automática de asistentes de IA, buscadores orgánicos, redes sociales y acceso directo",
      margin + 4,
      y + 10
    );

    let bY = y + 14;
    const maxShare = Math.max(1, ...buckets.map((b) => b.sharePct));
    const barX = margin + 48;
    const barMaxW = contentWidth - 96;

    for (const b of buckets) {
      const barCol: Rgb = b.category.includes("IA")
        ? COLORS.indigo
        : b.category.includes("Buscador")
        ? COLORS.emerald
        : b.category.includes("Social")
        ? COLORS.sky
        : COLORS.slate500;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.6);
      textRgb(doc, COLORS.slate700);
      doc.text(b.category, margin + 4, bY + 4);

      fillRgb(doc, COLORS.slate50);
      doc.roundedRect(barX, bY + 0.8, barMaxW, 4.6, 1.2, 1.2, "F");
      const w = Math.max(b.sessions > 0 ? 3 : 0, (b.sharePct / maxShare) * barMaxW);
      if (w > 0) {
        fillRgb(doc, barCol);
        doc.roundedRect(barX, bY + 0.8, w, 4.6, 1.2, 1.2, "F");
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.4);
      textRgb(doc, COLORS.slate900);
      doc.text(
        `${fmtInt(b.sessions)} ses. (${fmtPct(b.sharePct)}) · ${fmtInt(b.activeUsers)} usr.`,
        margin + contentWidth - 4,
        bY + 4,
        { align: "right" }
      );
      bY += 8;
    }

    y += bucketCardH + 5;
  }

  // Bloque dedicado a Tráfico desde IAs
  const aiRefs = ga4?.aiReferrals ?? [];
  fillRgb(doc, COLORS.indigoSoft);
  doc.setDrawColor(199, 210, 254);
  const aiBoxH = aiRefs.length > 0 ? 15 + Math.min(aiRefs.length, 6) * 5.2 : 16;
  y = ensurePageSpace(doc, y, aiBoxH + 4);
  doc.roundedRect(margin, y, contentWidth, aiBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  textRgb(doc, COLORS.indigo);
  doc.text("Tráfico Referido por Inteligencias Artificiales (GEO / AI Search)", margin + 4, y + 6);

  if (aiRefs.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    textRgb(doc, COLORS.slate700);
    doc.text(
      "En este período GA4 no registró sesiones con referrer de ChatGPT, Perplexity, Gemini, Claude o Copilot. Reforzar blog y fichas estructuradas para ganar visibilidad en buscadores IA.",
      margin + 4,
      y + 11.2,
      { maxWidth: contentWidth - 8 }
    );
  } else {
    let aiY = y + 11;
    for (const ai of aiRefs.slice(0, 6)) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.6);
      textRgb(doc, COLORS.slate900);
      doc.text(`• ${ai.source} (${ai.medium})`, margin + 5, aiY);
      doc.setFont("helvetica", "normal");
      textRgb(doc, COLORS.slate700);
      doc.text(
        `${fmtInt(ai.sessions)} sesiones  ·  ${fmtInt(ai.activeUsers)} usuarios  ·  ${fmtPct(ai.engagementRate)} interacción`,
        margin + contentWidth - 4,
        aiY,
        { align: "right" }
      );
      aiY += 5.2;
    }
  }
  y += aiBoxH + 6;

  // Tabla: Detalle de Fuentes Exactas (Fuente / Medio)
  const sources = ga4?.sourceMediums ?? [];
  if (sources.length > 0) {
    y = ensurePageSpace(doc, y, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    textRgb(doc, COLORS.slate900);
    doc.text("Top Fuentes Exactas de Tráfico (Fuente / Medio)", margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Fuente", "Medio", "Categoría", "Sesiones", "Usuarios", "Interacción"]],
      body: sources.slice(0, 14).map((r) => [
        truncate(r.source, 28),
        truncate(r.medium, 16),
        r.category,
        fmtInt(r.sessions),
        fmtInt(r.activeUsers),
        fmtPct(r.engagementRate),
      ]),
      theme: "striped",
      headStyles: { fillColor: COLORS.slate900, textColor: COLORS.white, fontSize: 7.2 },
      bodyStyles: { fontSize: 7.2, textColor: COLORS.slate700 },
      columnStyles: {
        3: { halign: "right", fontStyle: "bold" },
        4: { halign: "right" },
        5: { halign: "right" },
      },
      styles: { cellPadding: 2, lineColor: COLORS.slate200, lineWidth: 0.15 },
    });
    y = (doc.lastAutoTable?.finalY ?? y + 20) + 6;
  }

  // Navegadores & Dispositivos + Ciudades
  const browsers = ga4?.browsers ?? [];
  const cities = ga4?.topCities ?? [];
  if (browsers.length > 0 || cities.length > 0) {
    y = ensurePageSpace(doc, y, 45);
    const halfW = (contentWidth - 4) / 2;

    if (browsers.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      textRgb(doc, COLORS.slate900);
      doc.text("Navegadores y Dispositivos", margin, y);

      autoTable(doc, {
        startY: y + 3,
        margin: { left: margin, right: pageWidth - margin - halfW },
        head: [["Navegador", "Disp.", "Ses.", "Usr."]],
        body: browsers.slice(0, 8).map((b) => [
          truncate(b.browser, 18),
          b.deviceCategory || "—",
          fmtInt(b.sessions),
          fmtInt(b.activeUsers),
        ]),
        theme: "striped",
        headStyles: { fillColor: COLORS.indigo, textColor: COLORS.white, fontSize: 7 },
        bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
        columnStyles: { 2: { halign: "right" }, 3: { halign: "right" } },
        styles: { cellPadding: 1.8 },
      });
    }

    const leftFinalY = doc.lastAutoTable?.finalY ?? y + 20;

    if (cities.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      textRgb(doc, COLORS.slate900);
      doc.text("Principales Ciudades (GA4)", margin + halfW + 4, y);

      autoTable(doc, {
        startY: y + 3,
        margin: { left: margin + halfW + 4, right: margin },
        head: [["Ciudad", "País", "Usr.", "Ses."]],
        body: cities.slice(0, 8).map((c) => [
          truncate(c.city, 18),
          truncate(c.country, 12),
          fmtInt(c.activeUsers),
          fmtInt(c.sessions),
        ]),
        theme: "striped",
        headStyles: { fillColor: COLORS.emerald, textColor: COLORS.white, fontSize: 7 },
        bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
        columnStyles: { 2: { halign: "right" }, 3: { halign: "right" } },
        styles: { cellPadding: 1.8 },
      });
    }

    y = Math.max(leftFinalY, doc.lastAutoTable?.finalY ?? leftFinalY) + 6;
  }

  // ============================================================================
  // PÁGINA 4: PALABRAS CLAVE EN GOOGLE (GSC), QUICK WINS & LANDING PAGES
  // ============================================================================
  doc.addPage();
  y = 18;
  y = drawSectionHeader(
    doc,
    margin,
    y,
    "SEO & Intención de Búsqueda",
    `Qué Palabras Buscan en Google para Llegar a QuHealthy (${report.periodDays} días)`,
    COLORS.emerald
  );

  const topQueries = gsc?.topQueries ?? [];
  if (topQueries.length > 0) {
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Palabra Clave / Búsqueda Real en Google", "Clics", "Impresiones", "CTR", "Pos. Prom."]],
      body: topQueries.slice(0, 18).map((q) => [
        truncate(q.query, 54),
        fmtInt(q.clicks),
        fmtInt(q.impressions),
        fmtPct(q.ctr),
        q.position.toFixed(1),
      ]),
      theme: "striped",
      headStyles: { fillColor: COLORS.slate900, textColor: COLORS.white, fontSize: 7.4 },
      bodyStyles: { fontSize: 7.3, textColor: COLORS.slate700 },
      columnStyles: {
        1: { halign: "right", fontStyle: "bold" },
        2: { halign: "right" },
        3: { halign: "right" },
        4: { halign: "right" },
      },
      styles: { cellPadding: 2, lineColor: COLORS.slate200, lineWidth: 0.15 },
    });
    y = (doc.lastAutoTable?.finalY ?? y + 30) + 7;
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    textRgb(doc, COLORS.slate500);
    doc.text("Sin consultas de Google Search Console registradas en esta ventana.", margin, y + 4);
    y += 12;
  }

  // SEO Quick Wins
  const quickWins = gsc?.quickWinQueries ?? [];
  if (quickWins.length > 0) {
    y = ensurePageSpace(doc, y, 42);
    y = drawSectionHeader(
      doc,
      margin,
      y,
      "Crecimiento Rápido",
      "Oportunidades SEO Inmediatas (Posición 4 a 20)",
      COLORS.amber
    );

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Palabra Clave", "Imp.", "Pos.", "+Clics Est.", "Recomendación"]],
      body: quickWins.slice(0, 8).map((w) => [
        truncate(w.query, 28),
        fmtInt(w.impressions),
        w.position.toFixed(1),
        `+${fmtInt(w.estimatedExtraClicks)}`,
        truncate(w.recommendation, 56),
      ]),
      theme: "striped",
      headStyles: { fillColor: COLORS.amber, textColor: COLORS.white, fontSize: 7.2 },
      bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
      columnStyles: {
        1: { halign: "right" },
        2: { halign: "right" },
        3: { halign: "right", fontStyle: "bold", textColor: COLORS.emerald },
      },
      styles: { cellPadding: 2 },
    });
    y = (doc.lastAutoTable?.finalY ?? y + 25) + 7;
  }

  // Top Landing Pages
  const landingPages = ga4?.landingPages ?? [];
  if (landingPages.length > 0) {
    y = ensurePageSpace(doc, y, 40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    textRgb(doc, COLORS.slate900);
    doc.text("Páginas de Entrada Principales (Landing Pages GA4)", margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["URL de Entrada", "Sesiones", "Usuarios", "Interacción"]],
      body: landingPages.slice(0, 10).map((lp) => [
        truncate(lp.landingPage, 62),
        fmtInt(lp.sessions),
        fmtInt(lp.activeUsers),
        fmtPct(lp.engagementRate),
      ]),
      theme: "striped",
      headStyles: { fillColor: COLORS.sky, textColor: COLORS.white, fontSize: 7.2 },
      bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
      columnStyles: {
        1: { halign: "right", fontStyle: "bold" },
        2: { halign: "right" },
        3: { halign: "right" },
      },
      styles: { cellPadding: 2 },
    });
  }

  // ============================================================================
  // PÁGINA 5: FINANZAS, PLANES, COSTOS GCP & OPERACIÓN CONTENIDO/CRM
  // ============================================================================
  doc.addPage();
  y = 18;
  y = drawSectionHeader(
    doc,
    margin,
    y,
    "Finanzas & Infraestructura",
    "Ingresos, Órdenes Marketplace, Planes y Costos Reales de GCP",
    COLORS.sky
  );

  // Costos GCP por mes + Top Servicios
  const gcpMonths = report.financials?.gcpBillingByMonth ?? [];
  const gcpServices = report.financials?.gcpBillingByService30d ?? [];
  if (gcpMonths.length > 0 || gcpServices.length > 0) {
    const halfW = (contentWidth - 4) / 2;

    if (gcpMonths.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.6);
      textRgb(doc, COLORS.slate900);
      doc.text("Facturación GCP Mensual (BigQuery)", margin, y);

      autoTable(doc, {
        startY: y + 3,
        margin: { left: margin, right: pageWidth - margin - halfW },
        head: [["Mes", "Bruto", "Créditos", "Neto"]],
        body: gcpMonths.slice(0, 5).map((m) => [
          m.invoiceMonth,
          `$${Number(m.grossCost).toLocaleString("es-MX", { minimumFractionDigits: 0 })}`,
          `$${Number(m.credits).toLocaleString("es-MX", { minimumFractionDigits: 0 })}`,
          `$${Number(m.netCost).toLocaleString("es-MX", { minimumFractionDigits: 0 })}`,
        ]),
        theme: "striped",
        headStyles: { fillColor: COLORS.slate900, textColor: COLORS.white, fontSize: 7 },
        bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
        columnStyles: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right", fontStyle: "bold" } },
        styles: { cellPadding: 1.8 },
      });
    }

    const leftY = doc.lastAutoTable?.finalY ?? y + 20;

    if (gcpServices.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.6);
      textRgb(doc, COLORS.slate900);
      doc.text("Top Servicios GCP (Últimos 30 días)", margin + halfW + 4, y);

      autoTable(doc, {
        startY: y + 3,
        margin: { left: margin + halfW + 4, right: margin },
        head: [["Servicio Cloud", "Costo Neto"]],
        body: gcpServices.slice(0, 6).map((sv) => [
          truncate(sv.serviceName, 26),
          `$${Number(sv.netCost).toLocaleString("es-MX", { minimumFractionDigits: 2 })}`,
        ]),
        theme: "striped",
        headStyles: { fillColor: COLORS.rose, textColor: COLORS.white, fontSize: 7 },
        bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
        columnStyles: { 1: { halign: "right", fontStyle: "bold" } },
        styles: { cellPadding: 1.8 },
      });
    }

    y = Math.max(leftY, doc.lastAutoTable?.finalY ?? leftY) + 7;
  }

  // Órdenes recientes Marketplace
  const recentOrders = report.financials?.orders ?? [];
  if (recentOrders.length > 0) {
    y = ensurePageSpace(doc, y, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    textRgb(doc, COLORS.slate900);
    doc.text("Últimas Órdenes del Marketplace (Pagadas e Intentos)", margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Orden", "Fecha", "Proveedor", "Comprador", "Monto", "Pago", "Estado"]],
      body: recentOrders.slice(0, 8).map((o) => [
        `#${o.id}`,
        o.createdAt ? o.createdAt.slice(0, 10) : "—",
        truncate(safeStr(o.providerName), 18),
        truncate(safeStr(o.consumerName || o.consumerEmail), 22),
        fmtMxn(o.totalAmount),
        o.paymentStatus === "COMPLETED" || o.paymentStatus === "PAID" ? "Pagado" : "Pendiente",
        o.orderStatus === "SHIPPED"
          ? "Enviado"
          : o.orderStatus === "DELIVERED"
          ? "Entregado"
          : o.orderStatus === "PROCESSING"
          ? "Por Enviar"
          : "Abandonado",
      ]),
      theme: "striped",
      headStyles: { fillColor: COLORS.emerald, textColor: COLORS.white, fontSize: 7 },
      bodyStyles: { fontSize: 7, textColor: COLORS.slate700 },
      columnStyles: { 4: { halign: "right", fontStyle: "bold" } },
      styles: { cellPadding: 1.8 },
    });
    y = (doc.lastAutoTable?.finalY ?? y + 25) + 7;
  }

  // Pulso de Contenido, Reseñas & Redes/CRM
  const sc = report.socialAndContent;
  y = ensurePageSpace(doc, y, 36);
  y = drawSectionHeader(
    doc,
    margin,
    y,
    "Contenido, Comunidad & CRM",
    "Blog, Reseñas, Notificaciones y Conversaciones WhatsApp / Redes",
    COLORS.emerald
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [["Indicador Operativo", "Valor Actual", "Detalle / Observación"]],
    body: [
      [
        "Artículos de Blog publicados",
        fmtInt(sc?.blogPostsTotal),
        sc?.latestBlogPost ? `Último publicado: ${sc.latestBlogPost.slice(0, 10)}` : "Sin publicaciones recientes",
      ],
      [
        "Reseñas verificadas",
        fmtInt(sc?.reviewsTotal),
        `Calificación promedio: ${Number(sc?.avgRating || 0).toFixed(2)} / 5.0`,
      ],
      [
        "Visitas registradas a tiendas",
        fmtInt(sc?.storeVisitsTotal),
        "Tráfico directo a perfiles médicos y tiendas de insumos",
      ],
      [
        "Correos enviados (30 días)",
        fmtInt(sc?.notificationsSent30d),
        "Transaccionales, KYC, envíos y recordatorios",
      ],
      [
        "Conexiones de Redes Sociales",
        fmtInt(sc?.connections?.length),
        (sc?.connections ?? [])
          .slice(0, 3)
          .map((c) => `${c.platform} (${c.accountName || "conectada"})`)
          .join(", ") || "Sin cuentas vinculadas",
      ],
    ],
    theme: "striped",
    headStyles: { fillColor: COLORS.slate900, textColor: COLORS.white, fontSize: 7.2 },
    bodyStyles: { fontSize: 7.2, textColor: COLORS.slate700 },
    columnStyles: { 1: { fontStyle: "bold", halign: "right" } },
    styles: { cellPadding: 2 },
  });

  // ============================================================================
  // PIE DE PÁGINA CORPORATIVO EN TODAS LAS PÁGINAS
  // ============================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawRgb(doc, COLORS.slate200);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    textRgb(doc, COLORS.slate500);
    doc.text(
      `QuHealthy · Reporte Ejecutivo Confidencial · Emitido el ${todayLabel}`,
      margin,
      pageHeight - 7.5
    );
    doc.text(
      `Página ${p} de ${totalPages}`,
      pageWidth - margin,
      pageHeight - 7.5,
      { align: "right" }
    );
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `QuHealthy_Reporte_Ejecutivo_${stamp}.pdf`;
  doc.save(filename);
  return filename;
}
