import { generateSlug } from "@/lib/utils";

export interface SupplyCategoryHub {
  slug: string;
  name: string;
  shortName: string;
  h1: string;
  title: string;
  metaDescription: string;
  intro: string;
  buyingGuideTitle: string;
  buyingGuidePoints: string[];
  matchKeywords: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export interface PublicCatalogProduct {
  id: number;
  type: string;
  name: string;
  description?: string;
  category?: string;
  imageUrl?: string;
  price?: number;
  compareAtPrice?: number;
  currency?: string;
  stockQuantity?: number;
  manufacturer?: string;
  sku?: string;
  mpn?: string;
  gtin?: string;
  averageRating?: number;
  reviewCount?: number;
  providerId?: number;
  providerName?: string;
  providerSlug?: string;
  providerCity?: string;
  updatedAt?: string;
}

export const SUPPLY_CATEGORIES: SupplyCategoryHub[] = [
  {
    slug: "laparoscopia-y-energia",
    name: "Laparoscopía y Energía Quirúrgica",
    shortName: "Laparoscopía y Energía",
    h1: "Insumos de Laparoscopía y Energía Quirúrgica en México",
    title: "Laparoscopía y Energía Quirúrgica — Precios y Envío en México | QuHealthy",
    metaDescription:
      "Compra pinzas LigaSure, Sonicision 7, Harmonic Focus, bolsas Endobag, trócares y mangueras de insuflación CO2 en México. Proveedores verificados y factura CFDI.",
    intro:
      "Encuentra instrumental desechable y generadores de energía avanzada para cirugía laparoscópica y mínimamente invasiva. Compara precios en MXN, disponibilidad inmediata y envío asegurado a clínicas y hospitales de todo México.",
    buyingGuideTitle: "Qué revisar antes de comprar insumos de laparoscopía",
    buyingGuidePoints: [
      "Verifica la compatibilidad de generador y pieza de mano (ej. LigaSure LS10 / Impact / Exact, Sonicision 7 o Harmonic Focus).",
      "Confirma calibre en milímetros (5 mm, 10 mm, 12 mm), longitud de vástago y condición estéril de fábrica.",
      "Solicita factura CFDI 4.0 y valida el estatus del proveedor certificado en QuHealthy antes del despacho.",
    ],
    matchKeywords: [
      "ligasure",
      "sonicision",
      "harmonic",
      "endobag",
      "trocar",
      "trócar",
      "insuflacion",
      "insuflación",
      "laparoscop",
      "pinza",
      "co2",
      "maryland",
      "bipolar",
      "veress",
    ],
    faqs: [
      {
        question: "¿Hacen envíos de pinzas LigaSure, Harmonic y Sonicision a todo México?",
        answer:
          "Sí. Los proveedores verificados en QuHealthy despachan a toda la República Mexicana con guía rastreable y empaque protegido para material estéril.",
      },
      {
        question: "¿Puedo facturar con CFDI 4.0 la compra de insumos de laparoscopía?",
        answer:
          "Sí. Todas las compras realizadas a través de proveedores registrados en QuHealthy permiten emitir factura CFDI 4.0 con tus datos fiscales.",
      },
      {
        question: "¿Los productos son nuevos y sellados de origen?",
        answer:
          "Los consumibles quirúrgicos se ofrecen nuevos en su empaque estéril original; en equipos biomédicos de consola se especifica claramente su condición y garantía.",
      },
    ],
  },
  {
    slug: "grapadoras-y-fijacion-quirurgica",
    name: "Grapadoras, Clips y Fijación Quirúrgica",
    shortName: "Grapadoras y Fijación",
    h1: "Grapadoras Lineales, Endo GIA, ProTack, AbsorbaTack y Hem-o-lok en México",
    title: "Grapadoras Quirúrgicas, Endo GIA, ProTack y Hem-o-lok — Precio MXN | QuHealthy",
    metaDescription:
      "Compara precios en México de Endo GIA 60mm, ProTack 5mm, AbsorbaTack 15, Hem-o-lok morado/dorado, Endoclip II, clips LT 300 y Endoloop Vicryl con envío seguro.",
    intro:
      "Catálogo especializado en grapadoras lineales y circulares, recargas cartucho, fijadores helicoidales absorbibles y de titanio, aplicadores de clips y ligaduras preformadas para cirugía general y de alta especialidad.",
    buyingGuideTitle: "Guía rápida para elegir grapadoras y clips quirúrgicos",
    buyingGuidePoints: [
      "Confirma el código de color y altura de grapa abierta/cerrada según el grosor del tejido (ej. Endo GIA 60 mm morada, azul o dorada).",
      "En fijación de mallas de hernia, elige entre tackers absorbibles (AbsorbaTack 15) o de titanio (ProTack 5 mm) según el protocolo quirúrgico.",
      "Valida la compatibilidad del aplicador con clips poliméricos (Hem-o-lok morado/dorado/verde) o de titanio (Endoclip II 5/10 mm, LT 300).",
    ],
    matchKeywords: [
      "grapadora",
      "endo gia",
      "endogia",
      "recarga",
      "protack",
      "absorbatack",
      "hem o lok",
      "hem-o-lok",
      "hemolok",
      "hemolock",
      "endoclip",
      "clip",
      "lt 300",
      "lt300",
      "endoloop",
      "vicryl",
      "sutura",
      "tacker",
    ],
    faqs: [
      {
        question: "¿Qué diferencia hay entre AbsorbaTack y ProTack 5 mm?",
        answer:
          "AbsorbaTack utiliza tachuelas absorbibles diseñadas para reabsorberse progresivamente, mientras que ProTack 5 mm emplea fijadores helicoidales de titanio permanentes.",
      },
      {
        question: "¿Cuentan con Hem-o-lok morado, verde y dorado disponibles?",
        answer:
          "En esta categoría se listan en tiempo real los tamaños y colores de clips Hem-o-lok y aplicadores con inventario activo de proveedores verificados.",
      },
      {
        question: "¿Cómo funciona la compra protegida en insumos de alto valor?",
        answer:
          "Tu pago se procesa con cifrado bancario vía Stripe y el pedido cuenta con seguimiento de envío y política de devolución de 15 días en QuHealthy.",
      },
    ],
  },
  {
    slug: "drenajes-y-cateteres",
    name: "Drenajes Quirúrgicos, Sondas y Catéteres",
    shortName: "Drenajes y Catéteres",
    h1: "Drenajes Blake 19 Fr, Catéter JJ y Sondas Quirúrgicas en México",
    title: "Drenaje Blake 19 Fr, Catéter JJ y Sondas — Precio y Envío México | QuHealthy",
    metaDescription:
      "Compra Drenaje Blake 19 Fr con reservorio, Catéter JJ doble J, drenajes Jackson-Pratt y sondas médicas en México. Envío rápido y factura CFDI en QuHealthy.",
    intro:
      "Insumos estériles de drenaje postoperatorio y cateterismo urológico o quirúrgico disponibles para entrega directa en clínicas, consultorios y hospitales de México.",
    buyingGuideTitle: "Aspectos clave al seleccionar drenajes y catéteres",
    buyingGuidePoints: [
      "Revisa el calibre en French (ej. Drenaje Blake 15 Fr o 19 Fr) y si incluye reservorio/bulbo de succión de 100 ml o 200 ml.",
      "En catéteres doble J (Catéter JJ), verifica longitud en cm, calibre Fr y si el kit incluye guía hidrofílica y empujador.",
      "Confirma lote y caducidad vigente al recibir tu pedido con respaldo de proveedor verificado.",
    ],
    matchKeywords: [
      "drenaje",
      "blake",
      "cateter",
      "catéter",
      "doble j",
      "jj",
      "sonda",
      "jackson",
      "reservorio",
      "aguja",
      "puncion",
      "punción",
      "canula",
      "cánula",
    ],
    faqs: [
      {
        question: "¿El Drenaje Blake 19 Fr incluye bulbo reservorio?",
        answer:
          "Cada ficha indica si el kit incluye el reservorio (ej. 200 ml) o si se trata únicamente del drenaje silicón acanalado; revisa la descripción técnica antes de agregar al carrito.",
      },
      {
        question: "¿Se puede pedir envío urgente a hospital o domicilio?",
        answer:
          "Sí. Puedes ingresar la dirección de tu clínica, consultorio u hospital en el checkout y dar seguimiento desde tu panel de Mis Pedidos.",
      },
    ],
  },
  {
    slug: "mallas-y-cirugia-hernia",
    name: "Mallas Quirúrgicas y Cirugía de Hernia",
    shortName: "Mallas Quirúrgicas",
    h1: "Mallas Quirúrgicas y Bard 3DMax Mesh para Hernia en México",
    title: "Mallas Quirúrgicas y Bard 3DMax Mesh — Precios en México | QuHealthy",
    metaDescription:
      "Encuentra mallas quirúrgicas de polipropileno, Bard 3DMax Mesh anatómicas, mallas compuestas y fijadores para plastia inguinal y ventral en QuHealthy México.",
    intro:
      "Selección de mallas protésicas anatómicas, de polipropileno y separación tisular para reparación laparoscópica y abierta de hernia inguinal, umbilical y ventral.",
    buyingGuideTitle: "Cómo elegir la malla quirúrgica adecuada",
    buyingGuidePoints: [
      "Verifica lateralidad (izquierda o derecha en mallas anatómicas 3DMax), dimensiones exactas y peso del tejido (ligera, mediana o estándar).",
      "Para abordaje intraperitoneal (IPOM), confirma recubrimiento antiadherente y compatibilidad con fijación absorbible.",
    ],
    matchKeywords: [
      "malla",
      "mesh",
      "bard",
      "3dmax",
      "3d max",
      "hernia",
      "polipropileno",
      "prolene",
      "ventral",
      "inguinal",
    ],
    faqs: [
      {
        question: "¿Tienen mallas Bard 3DMax Mesh izquierda y derecha?",
        answer:
          "La disponibilidad por lateralidad y tamaño (mediana, grande, extra grande) se muestra actualizada en cada ficha de producto del catálogo.",
      },
      {
        question: "¿Los proveedores de mallas quirúrgicas están verificados?",
        answer:
          "Sí. QuHealthy valida la identidad comercial, RFC y cumplimiento regulatorio de los distribuidores publicados en el marketplace.",
      },
    ],
  },
  {
    slug: "equipo-biomedico-y-quirofano",
    name: "Equipo Biomédico, Torres de Video y Quirófano",
    shortName: "Equipo Biomédico",
    h1: "Torres Stryker 1688, Consolas LigaSure y Equipo de Quirófano en México",
    title: "Stryker 1688, Consolas LigaSure y Equipo Biomédico — Precio MXN | QuHealthy",
    metaDescription:
      "Cotiza y compra cámara Stryker 1688, grabador SDC3, carrito Stryker, consolas LigaSure LS10 y fuentes de luz CLV-180 en México con proveedores verificados.",
    intro:
      "Equipamiento médico y quirúrgico de alta especialidad para clínicas ambulatorias, hospitales y centros de endoscopía: torres de laparoscopía, fuentes de luz, grabadores clínicos y consolas electroquirúrgicas.",
    buyingGuideTitle: "Recomendaciones para adquirir equipo biomédico en línea",
    buyingGuidePoints: [
      "Verifica accesorios incluidos (cabezal, fuente de luz, cables, carrito o pedal) y garantía técnica vigente.",
      "Para pedidos institucionales o compras múltiples de quirófano, puedes emitir factura CFDI y solicitar soporte del proveedor verificado.",
    ],
    matchKeywords: [
      "stryker",
      "1688",
      "sdc3",
      "carrito",
      "consola",
      "generador",
      "clv180",
      "clv-180",
      "olympus",
      "camara",
      "cámara",
      "monitor",
      "torre",
      "fuente de luz",
      "grabador",
      "equipo",
    ],
    faqs: [
      {
        question: "¿Cuál es el tiempo de entrega para equipos Stryker o consolas LigaSure?",
        answer:
          "El despacho se coordina en 1 a 2 días hábiles tras la confirmación de pago, con entrega asegurada en 2 a 5 días hábiles en las principales ciudades de México.",
      },
      {
        question: "¿Puedo comprar equipo biomédico con tarjeta o transferencia y factura?",
        answer:
          "Sí, el checkout soporta pago protegido con Stripe y facturación CFDI 4.0 a nombre de persona física con actividad empresarial o clínica/hospital.",
      },
    ],
  },
  {
    slug: "consumibles-y-material-clinico",
    name: "Consumibles y Material Clínico General",
    shortName: "Material Clínico",
    h1: "Consumibles Médicos y Material de Curación en México",
    title: "Insumos Médicos y Material Clínico — Catálogo y Precios MXN | QuHealthy",
    metaDescription:
      "Compra guantes estériles, material de curación, consumibles hospitalarios e insumos médicos en México con envío rápido y proveedores verificados en QuHealthy.",
    intro:
      "Todo el catálogo de consumibles médicos, equipo de protección y material quirúrgico disponible en el marketplace de QuHealthy con precios transparentes en pesos mexicanos.",
    buyingGuideTitle: "Ventajas de surtir tu clínica en QuHealthy",
    buyingGuidePoints: [
      "Precios visibles en MXN sin esperar cotizaciones manuales en insumos de alta rotación.",
      "Proveedores verificados, compra protegida y factura CFDI disponible para deducibilidad clínica.",
    ],
    matchKeywords: [],
    faqs: [
      {
        question: "¿Quién puede comprar insumos médicos en QuHealthy?",
        answer:
          "Médicos especialistas, clínicas, hospitales, compradores institucionales y pacientes que requieran material de curación o insumos autorizados.",
      },
      {
        question: "¿Cómo puedo calificar un producto después de recibirlo?",
        answer:
          "Al confirmarse la entrega de tu pedido, podrás calificar cada insumo directamente desde tu panel de Mis Pedidos o mediante la invitación verificada.",
      },
    ],
  },
];

export function getSupplyCategoryBySlug(slug: string): SupplyCategoryHub | undefined {
  return SUPPLY_CATEGORIES.find((c) => c.slug === slug);
}

export function matchProductToCategorySlug(product: {
  name?: string;
  description?: string;
  category?: string;
}): string {
  const haystack = `${product.name || ""} ${product.category || ""} ${product.description || ""}`.toLowerCase();
  for (const cat of SUPPLY_CATEGORIES) {
    if (cat.matchKeywords.length === 0) continue;
    if (cat.matchKeywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      return cat.slug;
    }
  }
  return "consumibles-y-material-clinico";
}

const KNOWN_MEDICAL_BRANDS: Array<{ keyword: string; brand: string }> = [
  { keyword: "stryker", brand: "Stryker" },
  { keyword: "ligasure", brand: "Medtronic Covidien" },
  { keyword: "covidien", brand: "Medtronic Covidien" },
  { keyword: "protack", brand: "Medtronic Covidien" },
  { keyword: "absorbatack", brand: "Medtronic Covidien" },
  { keyword: "endo gia", brand: "Medtronic Covidien" },
  { keyword: "endoclip", brand: "Medtronic Covidien" },
  { keyword: "sonicision", brand: "Medtronic" },
  { keyword: "harmonic", brand: "Ethicon" },
  { keyword: "ethicon", brand: "Ethicon" },
  { keyword: "vicryl", brand: "Ethicon" },
  { keyword: "endoloop", brand: "Ethicon" },
  { keyword: "hem o lok", brand: "Teleflex Weck" },
  { keyword: "hem-o-lok", brand: "Teleflex Weck" },
  { keyword: "hemolok", brand: "Teleflex Weck" },
  { keyword: "bard", brand: "BD Bard" },
  { keyword: "3dmax", brand: "BD Bard" },
  { keyword: "olympus", brand: "Olympus" },
  { keyword: "clv180", brand: "Olympus" },
  { keyword: "blake", brand: "Ethicon" },
];

export function inferMedicalBrand(product: {
  manufacturer?: string;
  name?: string;
  providerName?: string;
}): string {
  if (product.manufacturer && product.manufacturer.trim().length > 1) {
    return product.manufacturer.trim();
  }
  const lower = (product.name || "").toLowerCase();
  for (const entry of KNOWN_MEDICAL_BRANDS) {
    if (lower.includes(entry.keyword)) {
      return entry.brand;
    }
  }
  if (product.providerName && product.providerName.trim().length > 1) {
    return product.providerName.trim();
  }
  return "QuHealthy";
}

export function buildMarketItemUrl(id: number | string, name: string, baseUrl = "https://www.quhealthy.org"): string {
  return `${baseUrl}/es/market/item/${id}-${generateSlug(name || "producto")}`;
}

export function escapeXml(raw?: string | number | null): string {
  if (raw === null || raw === undefined) return "";
  return String(raw)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function fetchAllMarketplaceProducts(maxPages = 10): Promise<PublicCatalogProduct[]> {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "https://api.quhealthy.org").replace(/\/$/, "");
  const seen = new Set<number>();
  const allProducts: PublicCatalogProduct[] = [];

  for (let page = 0; page < maxPages; page++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(
        `${apiUrl}/api/catalog/search/items?type=PRODUCT&size=100&page=${page}&radiusKm=999999`,
        {
          signal: controller.signal,
          next: { revalidate: 1800 },
          headers: {
            Accept: "application/json",
            "User-Agent": "Mozilla/5.0 (compatible; QuHealthy/1.0; +Next.js Server)",
          },
        }
      );
      if (!res.ok) break;
      const data = await res.json();
      const batch: PublicCatalogProduct[] = [
        ...(Array.isArray(data?.sponsored) ? data.sponsored : []),
        ...(Array.isArray(data?.organic) ? data.organic : []),
      ];
      if (batch.length === 0) break;

      for (const item of batch) {
        if (item?.id && !seen.has(item.id)) {
          seen.add(item.id);
          allProducts.push(item);
        }
      }
      if (batch.length < 100) break;
    } catch (err) {
      console.error(`[CatalogFetch] Error on page ${page}:`, err);
      break;
    } finally {
      clearTimeout(timer);
    }
  }

  return allProducts;
}
