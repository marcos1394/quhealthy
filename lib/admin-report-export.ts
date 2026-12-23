import type {
  PlatformExecutiveReportDTO,
  UnitEconomicsDTO,
} from "@/services/admin.service";

const fmtDate = (iso?: string | null): string => {
  if (!iso) return "";
  return iso.slice(0, 10);
};

const yesNo = (v?: boolean): string => (v ? "Sí" : "No");

/**
 * Genera y descarga un libro de Excel (.xlsx) multi-hoja con el reporte ejecutivo
 * completo de QuHealthy: Usuarios & Embudo, Proveedores/Insumos, Clientes,
 * Finanzas/Planes/Costos GCP, SEO (Search Console) y Tráfico GA4/Redes.
 */
export async function exportPlatformExecutiveReportXlsx(
  report: PlatformExecutiveReportDTO,
  economics?: UnitEconomicsDTO | null
): Promise<string> {
  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();
  const s = report.summary;
  const gsc = report.growth?.searchConsole;
  const ga4 = report.growth?.ga4;

  // 1. RESUMEN EJECUTIVO
  const summaryRows = [
    { Categoría: "Meta", Métrica: "Fecha de generación (UTC)", Valor: report.generatedAt },
    { Categoría: "Meta", Métrica: "Ventana de análisis SEO/GA4 (días)", Valor: report.periodDays },
    { Categoría: "Usuarios", Métrica: "Pacientes / Clientes registrados", Valor: s.totalConsumers },
    { Categoría: "Usuarios", Métrica: "Pacientes con correo verificado", Valor: s.verifiedConsumers },
    { Categoría: "Usuarios", Métrica: "Proveedores registrados (Médicos + Insumos)", Valor: s.totalProviders },
    { Categoría: "Usuarios", Métrica: "Proveedores con correo verificado", Valor: s.verifiedProviders },
    { Categoría: "Usuarios", Métrica: "Proveedores con Onboarding/KYC aprobado", Valor: s.onboardingApprovedProviders },
    { Categoría: "Usuarios", Métrica: "Tiendas creadas (store_profiles)", Valor: s.storesCreated },
    { Categoría: "Usuarios", Métrica: "Tiendas visibles en Marketplace", Valor: s.storesVisible },
    { Categoría: "Usuarios", Métrica: "Proveedores con catálogo activo", Valor: s.providersWithCatalog },
    { Categoría: "Usuarios", Métrica: "Ítems activos en catálogo", Valor: s.activeCatalogItems },
    { Categoría: "Usuarios", Métrica: "Proveedores con horarios configurados", Valor: s.providersWithSchedules },
    { Categoría: "Usuarios", Métrica: "Proveedores con Stripe Connect activo", Valor: s.providersWithStripeConnect },
    { Categoría: "Usuarios", Métrica: "Organizaciones de insumos médicos", Valor: s.totalSuppliers },
    { Categoría: "Usuarios", Métrica: "Fundaciones registradas", Valor: s.totalFoundations },
    { Categoría: "Usuarios", Métrica: "Colaboradores / Staff registrados", Valor: s.totalClinicStaff },
    { Categoría: "Finanzas", Métrica: "Suscripciones en estado ACTIVE", Valor: s.activeSubscriptions },
    { Categoría: "Finanzas", Métrica: "Suscripciones ACTIVE pero vencidas", Valor: s.expiredActiveSubscriptions },
    { Categoría: "Finanzas", Métrica: "Suscripciones en prueba (TRIALING)", Valor: s.trialingSubscriptions },
    { Categoría: "Finanzas", Métrica: "Órdenes Marketplace pagadas", Valor: s.paidOrdersCount },
    { Categoría: "Finanzas", Métrica: "GMV Marketplace pagado (MXN)", Valor: Number(s.paidOrdersGmv || 0) },
    { Categoría: "Finanzas", Métrica: "Órdenes pendientes de pago", Valor: s.pendingOrdersCount },
    { Categoría: "Finanzas", Métrica: "Monto en carritos pendientes (MXN)", Valor: Number(s.pendingOrdersAmount || 0) },
    { Categoría: "Finanzas", Métrica: "Citas históricas registradas", Valor: s.totalAppointments },
    {
      Categoría: "Costos GCP",
      Métrica: "Costo neto GCP mes en curso (MXN)",
      Valor: s.gcpBillingConnected
        ? Number(s.gcpCurrentMonthNetMxn || 0)
        : Number(economics?.cloudCosts || 0),
    },
    { Categoría: "SEO (GSC)", Métrica: `Clics orgánicos (${report.periodDays}d)`, Valor: gsc?.totals?.clicks ?? 0 },
    { Categoría: "SEO (GSC)", Métrica: `Impresiones orgánicas (${report.periodDays}d)`, Valor: gsc?.totals?.impressions ?? 0 },
    {
      Categoría: "SEO (GSC)",
      Métrica: `CTR orgánico % (${report.periodDays}d)`,
      Valor: gsc?.totals ? Number((gsc.totals.ctr * 100).toFixed(2)) : 0,
    },
    {
      Categoría: "SEO (GSC)",
      Métrica: `Posición promedio Google (${report.periodDays}d)`,
      Valor: gsc?.totals ? Number(gsc.totals.avgPosition.toFixed(1)) : 0,
    },
    { Categoría: "Tráfico (GA4)", Métrica: `Usuarios activos (${report.periodDays}d)`, Valor: ga4?.totals?.activeUsers ?? 0 },
    { Categoría: "Tráfico (GA4)", Métrica: `Sesiones (${report.periodDays}d)`, Valor: ga4?.totals?.sessions ?? 0 },
    { Categoría: "Tráfico (GA4)", Métrica: `Vistas de página (${report.periodDays}d)`, Valor: ga4?.totals?.screenPageViews ?? 0 },
    { Categoría: "Contenido", Métrica: "Artículos de blog publicados", Valor: report.socialAndContent.blogPostsTotal },
    { Categoría: "Contenido", Métrica: "Reseñas verificadas / promedio", Valor: `${report.socialAndContent.reviewsTotal} (${report.socialAndContent.avgRating}★)` },
    { Categoría: "Contenido", Métrica: "Visitas registradas a tiendas", Valor: report.socialAndContent.storeVisitsTotal },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), "Resumen_Ejecutivo");

  // 2. PROVEEDORES & EMBUDO
  const providerRows = report.providers.map((p) => ({
    ID: p.id,
    Nombre: p.fullName,
    Negocio: p.businessName || "",
    Correo: p.email,
    Teléfono: p.phone || "",
    Rol: p.role,
    Tipo: p.providerType || "",
    Estatus: p.status,
    "Correo Verificado": yesNo(p.emailVerified),
    "Tel. Verificado": yesNo(p.phoneVerified),
    "Onboarding": p.onboardingStatus,
    "KYC": p.kycStatus,
    "Cédula": p.licenseStatus,
    "Fiscal": p.fiscalStatus,
    "Tienda Creada": yesNo(p.hasStoreProfile),
    "Visible Marketplace": yesNo(p.marketplaceVisible),
    "Slug Tienda": p.storeSlug || "",
    "Ítems Activos": p.activeCatalogItems,
    "Ítems Totales": p.totalCatalogItems,
    Ubicaciones: p.locationsCount,
    Horarios: p.schedulesCount,
    Documentos: p.docsCount,
    "Stripe Connect": yesNo(p.stripeChargesEnabled),
    Plan: p.planName || "Sin plan",
    "Precio Plan MXN": Number(p.planPrice || 0),
    "Estatus Plan": p.subscriptionStatus || "",
    "Gateway Plan": p.subscriptionGateway || "",
    "Vence Plan": fmtDate(p.subscriptionPeriodEnd),
    "Plan Vencido": yesNo(p.subscriptionExpired),
    Citas: p.appointmentsCount,
    "Órdenes": p.ordersCount,
    "GMV Pagado MXN": Number(p.paidOrdersGmv || 0),
    "Fecha Registro": fmtDate(p.createdAt),
    "Último Login": fmtDate(p.lastLoginAt),
  }));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(providerRows.length ? providerRows : [{ Nota: "Sin proveedores" }]),
    "Proveedores_Embudo"
  );

  // 3. INSUMOS, FUNDACIONES & STAFF
  const orgRows: Record<string, string | number>[] = [
    ...report.suppliers.map((sup) => ({
      Categoría: "Proveedor Insumos",
      ID: sup.id,
      OwnerID: sup.ownerUserId,
      Nombre: sup.brandName || sup.legalName || "",
      "Razón Social / RFC": `${sup.legalName || ""} ${sup.rfc ? `(${sup.rfc})` : ""}`.trim(),
      Correo: sup.contactEmail || "",
      Estatus: sup.status,
      Detalle: `Almacenes: ${sup.warehousesCount} | Docs: ${sup.documentsCount} | Productos: ${sup.productsCount} | Miembros: ${sup.membersCount}`,
      Registro: fmtDate(sup.createdAt),
    })),
    ...report.foundations.map((f) => ({
      Categoría: "Fundación",
      ID: f.id,
      OwnerID: f.userId,
      Nombre: f.brandName || f.legalName || "",
      "Razón Social / RFC": f.rfc || "",
      Correo: "",
      Estatus: f.verificationStatus,
      Detalle: `Paso ${f.currentStep}/5 | Completado: ${yesNo(f.completed)}`,
      Registro: fmtDate(f.createdAt),
    })),
    ...report.clinicStaff.map((st) => ({
      Categoría: "Staff / Empleado",
      ID: st.id,
      OwnerID: st.providerId,
      Nombre: st.fullName,
      "Razón Social / RFC": st.staffRole,
      Correo: st.email,
      Estatus: `${st.status} (Email verif: ${yesNo(st.emailVerified)})`,
      Detalle: st.permissions || "",
      Registro: fmtDate(st.createdAt),
    })),
  ];
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(orgRows.length ? orgRows : [{ Nota: "Sin registros" }]),
    "Insumos_Fundaciones_Staff"
  );

  // 4. CLIENTES / PACIENTES
  const consumerRows = report.consumers.map((c) => ({
    ID: c.id,
    Nombre: c.fullName,
    Correo: c.email,
    Teléfono: c.phone || "",
    Estatus: c.status,
    "Correo Verificado": yesNo(c.emailVerified),
    "Tel. Verificado": yesNo(c.phoneVerified),
    Citas: c.appointmentsCount,
    "Órdenes": c.ordersCount,
    "Total Pagado MXN": Number(c.paidOrdersTotal || 0),
    Reseñas: c.reviewsCount,
    "Fecha Registro": fmtDate(c.createdAt),
    "Último Login": fmtDate(c.lastLoginAt),
  }));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(consumerRows.length ? consumerRows : [{ Nota: "Sin clientes" }]),
    "Clientes_Pacientes"
  );

  // 5. FINANZAS: SUSCRIPCIONES, ÓRDENES Y COSTOS GCP
  const subRows = report.financials.subscriptions.map((sub) => ({
    Tipo: "Suscripción",
    ID: sub.id,
    Proveedor: sub.businessName || sub.providerEmail || `#${sub.providerId}`,
    Correo: sub.providerEmail || "",
    Plan_Concepto: sub.planName || "",
    Monto_MXN: Number(sub.planPrice || 0),
    Estatus: sub.expired && sub.status === "ACTIVE" ? "ACTIVE (VENCIDA)" : sub.status,
    Gateway: sub.gateway || "",
    Inicio: fmtDate(sub.currentPeriodStart),
    Vencimiento: fmtDate(sub.currentPeriodEnd),
  }));
  const orderRows = report.financials.orders.map((o) => ({
    Tipo: "Orden Marketplace",
    ID: `#${o.id}`,
    Proveedor: o.providerName || `#${o.providerId}`,
    Correo: o.consumerEmail || "",
    Plan_Concepto: `${o.consumerName || "Cliente"} (${o.orderStatus})`,
    Monto_MXN: Number(o.totalAmount || 0),
    Estatus: o.paymentStatus,
    Gateway: "STRIPE",
    Inicio: fmtDate(o.createdAt),
    Vencimiento: o.trackingNumber || "",
  }));
  const gcpMonthRows = report.financials.gcpBillingByMonth.map((m) => ({
    Tipo: "Costo GCP Mensual",
    ID: m.invoiceMonth,
    Proveedor: "Google Cloud Platform",
    Correo: "",
    Plan_Concepto: `Bruto: ${m.grossCost} | Créditos: ${m.credits}`,
    Monto_MXN: Number(m.netCost || 0),
    Estatus: m.currency,
    Gateway: "BigQuery Billing",
    Inicio: m.invoiceMonth,
    Vencimiento: "",
  }));
  const gcpSvcRows = report.financials.gcpBillingByService30d.map((sv) => ({
    Tipo: "Costo GCP Servicio (30d)",
    ID: sv.serviceName,
    Proveedor: "Google Cloud Platform",
    Correo: "",
    Plan_Concepto: `Bruto: ${sv.grossCost} | Créditos: ${sv.credits}`,
    Monto_MXN: Number(sv.netCost || 0),
    Estatus: sv.currency,
    Gateway: "BigQuery Billing",
    Inicio: "Últimos 30d",
    Vencimiento: "",
  }));
  const financeRows = [...subRows, ...orderRows, ...gcpMonthRows, ...gcpSvcRows];
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(financeRows.length ? financeRows : [{ Nota: "Sin datos financieros" }]),
    "Finanzas_Planes_Costos"
  );

  // 6. SEO (SEARCH CONSOLE)
  const seoRows: Record<string, string | number>[] = [
    ...(gsc?.topQueries || []).map((q) => ({
      Tipo: "Búsqueda (Query)",
      Clave: q.query,
      Clics: q.clicks,
      Impresiones: q.impressions,
      "CTR %": Number((q.ctr * 100).toFixed(2)),
      "Posición Promedio": Number(q.position.toFixed(1)),
    })),
    ...(gsc?.topPages || []).map((pg) => ({
      Tipo: "Página (URL)",
      Clave: pg.page,
      Clics: pg.clicks,
      Impresiones: pg.impressions,
      "CTR %": Number((pg.ctr * 100).toFixed(2)),
      "Posición Promedio": Number(pg.position.toFixed(1)),
    })),
    ...(gsc?.countries || []).map((c) => ({
      Tipo: "País",
      Clave: c.key.toUpperCase(),
      Clics: c.clicks,
      Impresiones: c.impressions,
      "CTR %": Number((c.ctr * 100).toFixed(2)),
      "Posición Promedio": Number(c.position.toFixed(1)),
    })),
  ];
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(seoRows.length ? seoRows : [{ Nota: gsc?.error || "Sin datos GSC" }]),
    "SEO_Search_Console"
  );

  // 7. TRÁFICO GA4 & REDES SOCIALES
  const ga4Rows: Record<string, string | number>[] = [
    ...(ga4?.channels || []).map((ch) => ({
      Sección: "Canal GA4",
      Nombre: ch.channel,
      Sesiones_o_Conteo: ch.sessions,
      Usuarios: ch.activeUsers,
      "Engagement %": Number((ch.engagementRate * 100).toFixed(1)),
    })),
    ...(ga4?.topPages || []).map((p) => ({
      Sección: "Página GA4",
      Nombre: p.pagePath,
      Sesiones_o_Conteo: p.views,
      Usuarios: p.activeUsers,
      "Engagement %": "",
    })),
    ...(ga4?.keyEvents || []).map((ev) => ({
      Sección: "Evento Clave GA4",
      Nombre: ev.eventName,
      Sesiones_o_Conteo: ev.count,
      Usuarios: "",
      "Engagement %": "",
    })),
    ...report.socialAndContent.connections.map((sc) => ({
      Sección: "Red Social Conectada",
      Nombre: `${sc.platform} (${sc.accountName || ""})`,
      Sesiones_o_Conteo: sc.followersCount ?? 0,
      Usuarios: sc.active ? "Activa" : "Inactiva",
      "Engagement %": "",
    })),
    ...report.socialAndContent.crmByStage.map((crm) => ({
      Sección: "CRM Conversaciones",
      Nombre: `${crm.platform} · ${crm.funnelStage} (${crm.status})`,
      Sesiones_o_Conteo: crm.conversationsCount,
      Usuarios: "",
      "Engagement %": "",
    })),
  ];
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(ga4Rows.length ? ga4Rows : [{ Nota: "Sin datos GA4/Redes" }]),
    "GA4_Trafico_y_Redes"
  );

  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `QuHealthy_Reporte_Plataforma_${dateStamp}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}
