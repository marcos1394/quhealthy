"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  X,
  Download,
  MessageCircle,
  Printer,
  Percent,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  MedicalProduct,
  PaymentTerm,
  SaveSupplierQuotePayload,
  SupplierOrganization,
  SupplierQuote,
} from "@/types/supplier";
import {
  buildSupplierQuoteWhatsAppUrl,
  formatPaymentTerm,
  formatQuoteStatus,
  generateSupplierQuotePdf,
} from "@/lib/pdf/supplierQuotePdf";

interface DraftQuoteItem {
  productId: number;
  productName: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  discountPercentage: number;
  taxRate: number;
  total: number;
}

interface CreateSupplierQuoteModalProps {
  open: boolean;
  products: MedicalProduct[];
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: SaveSupplierQuotePayload) => Promise<void>;
}

export function CreateSupplierQuoteModal({
  open,
  products,
  isSaving,
  onClose,
  onSubmit,
}: CreateSupplierQuoteModalProps) {
  const [buyerOrgName, setBuyerOrgName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerRfc, setBuyerRfc] = useState("");
  const [validDays, setValidDays] = useState(15);
  const [paymentTerms, setPaymentTerms] = useState<PaymentTerm>("IMMEDIATE");
  const [leadTimeDays, setLeadTimeDays] = useState(3);
  const [shippingAmount, setShippingAmount] = useState("0");
  const [notes, setNotes] = useState(
    "Precios expresados en MXN más IVA. Envío asegurado con número de guía y rastreo."
  );

  const [items, setItems] = useState<DraftQuoteItem[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [selectedProdId, setSelectedProdId] = useState<number | "">("");
  const [itemQty, setItemQty] = useState<number>(1);
  const [itemPrice, setItemPrice] = useState<string>("");
  const [itemDiscount, setItemDiscount] = useState<string>("0");

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products.slice(0, 80);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q)) ||
          (p.brand && p.brand.toLowerCase().includes(q))
      )
      .slice(0, 80);
  }, [products, productSearch]);

  if (!open) return null;

  const handleProductSelect = (prodId: number) => {
    setSelectedProdId(prodId);
    const p = products.find((x) => x.id === prodId);
    if (p && p.basePriceB2c) {
      setItemPrice(String(p.basePriceB2c));
    }
  };

  const handleAddItem = () => {
    const unitP = parseFloat(itemPrice);
    if (!selectedProdId || Number.isNaN(unitP) || unitP <= 0 || itemQty <= 0) {
      toast.warning("Selecciona un insumo, precio unitario y cantidad válida.");
      return;
    }

    const p = products.find((x) => x.id === Number(selectedProdId));
    if (!p) return;

    const disc = Math.min(100, Math.max(0, parseFloat(itemDiscount) || 0));
    const effectiveP = unitP * (1 - disc / 100);
    const lineTotal = effectiveP * itemQty;

    setItems((prev) => [
      ...prev,
      {
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        quantity: itemQty,
        unitPrice: unitP,
        discountPercentage: disc,
        taxRate: 0.16,
        total: lineTotal,
      },
    ]);

    setSelectedProdId("");
    setProductSearch("");
    setItemPrice("");
    setItemDiscount("0");
    setItemQty(1);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const calculatedSubtotal = items.reduce((acc, it) => acc + it.total, 0);
  const calculatedTax = calculatedSubtotal * 0.16;
  const calculatedShipping = parseFloat(shippingAmount) || 0;
  const calculatedGrandTotal = calculatedSubtotal + calculatedTax + calculatedShipping;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerOrgName.trim() || items.length === 0) {
      toast.warning("Ingresa el nombre del comprador y añade al menos un insumo.");
      return;
    }

    const validUntilDate = new Date();
    validUntilDate.setDate(validUntilDate.getDate() + Math.max(1, validDays || 15));

    await onSubmit({
      buyerOrganizationName: buyerOrgName.trim(),
      buyerContactEmail: buyerEmail.trim() || undefined,
      buyerContactPhone: buyerPhone.trim() || undefined,
      buyerRfc: buyerRfc.trim() || undefined,
      validUntil: validUntilDate.toISOString().split("T")[0],
      paymentTerms,
      deliveryLeadTimeDays: Math.max(1, leadTimeDays || 3),
      shippingAmount: calculatedShipping,
      notes: notes.trim() || undefined,
      items: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        discountPercentage: i.discountPercentage,
        taxRate: i.taxRate,
      })),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div
        style={{ colorScheme: "light" }}
        className="bg-white text-slate-900 rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-5 text-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-emerald-600 tracking-wider">
              Propuesta Comercial Membretada
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              Crear Cotización Profesional
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Cliente / Clínica / Hospital *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Clínica Dental Sonrisa o Dr. Juan Pérez"
                value={buyerOrgName}
                onChange={(e) => setBuyerOrgName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">RFC del Comprador</label>
              <input
                type="text"
                placeholder="HSR980101XYZ (opcional)"
                value={buyerRfc}
                onChange={(e) => setBuyerRfc(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                WhatsApp / Teléfono del Cliente
              </label>
              <input
                type="tel"
                placeholder="Ej. 6671234567 (habilita envío directo por WhatsApp)"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Correo del Cliente</label>
              <input
                type="email"
                placeholder="compras@clinica.com (opcional)"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Condiciones de Pago *</label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value as PaymentTerm)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 font-medium"
              >
                <option value="IMMEDIATE">Contado / Inmediato</option>
                <option value="FIFTY_FIFTY">50% Anticipo / 50% Entrega</option>
                <option value="ON_DELIVERY">Contra Entrega (COD)</option>
                <option value="NET_15">Crédito 15 días (NET 15)</option>
                <option value="NET_30">Crédito 30 días (NET 30)</option>
                <option value="NET_60">Crédito 60 días (NET 60)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Vigencia (Días)</label>
              <input
                type="number"
                min="1"
                value={validDays}
                onChange={(e) => setValidDays(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Tiempo de Entrega (Días Hábiles)
              </label>
              <input
                type="number"
                min="1"
                value={leadTimeDays}
                onChange={(e) => setLeadTimeDays(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50"
              />
            </div>
          </div>

          {/* Agregar Insumos con buscador */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h4 className="font-bold text-slate-800 text-xs">
                Agregar Insumos del Catálogo ({products.length} disponibles)
              </h4>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filtrar por nombre, marca o SKU..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5">
                <select
                  value={selectedProdId}
                  onChange={(e) => handleProductSelect(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                >
                  <option value="">Selecciona insumo ({filteredProducts.length})...</option>
                  {filteredProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku ? `[${p.sku}] ` : ""}
                      {p.name}
                      {p.basePriceB2c ? ` ($${p.basePriceB2c})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Precio Unitario"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-bold"
                />
              </div>

              <div className="sm:col-span-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Cant."
                  value={itemQty}
                  onChange={(e) => setItemQty(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                />
              </div>

              <div className="sm:col-span-2 relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  placeholder="Desc %"
                  value={itemDiscount}
                  onChange={(e) => setItemDiscount(e.target.value)}
                  className="w-full pl-2.5 pr-6 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                />
                <Percent className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddItem}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1 text-[11px] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Añadir Partida
              </button>
            </div>
          </div>

          {/* Tabla de Partidas */}
          {items.length > 0 && (
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Insumo</th>
                    <th className="p-2.5 text-center">Cant.</th>
                    <th className="p-2.5 text-right">P. Unitario</th>
                    <th className="p-2.5 text-center">Desc.</th>
                    <th className="p-2.5 text-right">Importe</th>
                    <th className="p-2.5 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it, idx) => (
                    <tr key={`${it.productId}-${idx}`}>
                      <td className="p-2.5">
                        <span className="font-bold text-slate-800 block">{it.productName}</span>
                        {it.sku && (
                          <span className="text-[10px] text-slate-400 font-mono">SKU: {it.sku}</span>
                        )}
                      </td>
                      <td className="p-2.5 text-center">{it.quantity} u.</td>
                      <td className="p-2.5 text-right font-mono">
                        ${it.unitPrice.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-2.5 text-center font-mono text-emerald-700">
                        {it.discountPercentage > 0 ? `${it.discountPercentage}%` : "—"}
                      </td>
                      <td className="p-2.5 text-right font-mono font-extrabold">
                        ${it.total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-rose-500 hover:text-rose-700 font-bold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Observaciones & Totales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Observaciones y Condiciones (aparecen en el PDF)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white text-xs"
              />
            </div>

            <div className="flex flex-col items-end justify-center gap-1.5 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex justify-between w-full text-slate-600">
                <span>Subtotal:</span>
                <span className="font-bold font-mono">
                  ${calculatedSubtotal.toLocaleString("es-MX", { minimumFractionDigits: 2 })} MXN
                </span>
              </div>
              <div className="flex justify-between w-full text-slate-600">
                <span>IVA (16%):</span>
                <span className="font-bold font-mono">
                  ${calculatedTax.toLocaleString("es-MX", { minimumFractionDigits: 2 })} MXN
                </span>
              </div>
              <div className="flex justify-between w-full text-slate-600 items-center">
                <span>Flete / Envío:</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={shippingAmount}
                  onChange={(e) => setShippingAmount(e.target.value)}
                  className="w-28 px-2 py-1 border border-slate-200 rounded-lg text-right font-mono font-bold bg-white"
                />
              </div>
              <div className="flex justify-between w-full border-t border-slate-200 pt-2 text-slate-900 font-black text-sm">
                <span>Total Cotizado:</span>
                <span className="font-mono text-emerald-700">
                  ${calculatedGrandTotal.toLocaleString("es-MX", { minimumFractionDigits: 2 })} MXN
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isSaving ? "Generando..." : "Emitir Cotización"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ViewSupplierQuoteModalProps {
  quote: SupplierQuote | null;
  organization: SupplierOrganization | null;
  onClose: () => void;
}

export function ViewSupplierQuoteModal({
  quote,
  organization,
  onClose,
}: ViewSupplierQuoteModalProps) {
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  if (!quote) return null;

  const brandName =
    organization?.brandName || quote.organizationName || organization?.legalName || "Proveedor QuHealthy";
  const supplierRfc = organization?.rfc || quote.organizationRfc;

  const handleDownloadPdf = async () => {
    try {
      setIsDownloadingPdf(true);
      await generateSupplierQuotePdf(quote, organization);
      toast.success(`PDF ${quote.quoteNumber} descargado.`);
    } catch {
      toast.error("No se pudo generar el PDF de la cotización.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const whatsappUrl = buildSupplierQuoteWhatsAppUrl(quote, organization);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div
        style={{ colorScheme: "light" }}
        className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6 text-xs print:p-0 print:border-none print:shadow-none"
      >
        {/* Header Cotización Membretada */}
        <div className="flex justify-between items-start border-b border-slate-200 pb-5">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 block">
              Propuesta Comercial Oficial
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-0.5">{brandName}</h2>
            {supplierRfc && (
              <p className="text-xs text-slate-500 font-mono mt-0.5">RFC: {supplierRfc}</p>
            )}
            <p className="text-xs text-slate-500">
              {[organization?.contactPhone, organization?.contactEmail].filter(Boolean).join(" • ") ||
                "Distribución de Insumos & Equipamiento Médico"}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-extrabold uppercase text-indigo-600 block">
              Cotización Formal
            </span>
            <span className="text-lg font-mono font-black text-slate-900 block">
              {quote.quoteNumber}
            </span>
            <span className="text-slate-400 text-[11px] block">
              Emisión: {quote.createdAt ? new Date(quote.createdAt).toLocaleDateString("es-MX") : ""}
            </span>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
              {formatQuoteStatus(quote.status)}
            </span>
          </div>
        </div>

        {/* Datos Comprador */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">
              Cliente / Razón Social:
            </span>
            <span className="font-bold text-slate-800 text-sm block">
              {quote.buyerOrganizationName}
            </span>
            {quote.buyerRfc && (
              <span className="text-slate-500 font-mono text-[11px] block">RFC: {quote.buyerRfc}</span>
            )}
            {(quote.buyerContactPhone || quote.buyerContactEmail) && (
              <span className="text-slate-500 text-[11px] block mt-0.5">
                {[quote.buyerContactPhone, quote.buyerContactEmail].filter(Boolean).join(" • ")}
              </span>
            )}
          </div>
          <div className="sm:text-right space-y-1">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">
                Condiciones de Pago:
              </span>
              <span className="font-bold text-slate-800">
                {formatPaymentTerm(quote.paymentTerms)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">
                Vigencia / Entrega:
              </span>
              <span className="font-bold text-slate-800">
                {quote.validUntil || "15 días"}
                {quote.deliveryLeadTimeDays ? ` • ${quote.deliveryLeadTimeDays} días hábiles` : ""}
              </span>
            </div>
          </div>
        </div>

        {/* Partidas */}
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
              <th className="py-2 px-3">Descripción</th>
              <th className="py-2 px-3 text-center">Cant.</th>
              <th className="py-2 px-3 text-right">P. Unitario</th>
              <th className="py-2 px-3 text-right">Importe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {quote.items?.map((it) => (
              <tr key={it.id}>
                <td className="py-3 px-3">
                  <span className="font-bold text-slate-800 block">{it.productName}</span>
                  {it.sku && (
                    <span className="text-[10px] text-slate-400 font-mono">SKU: {it.sku}</span>
                  )}
                  {Number(it.discountPercentage || 0) > 0 && (
                    <span className="ml-2 text-[10px] font-bold text-emerald-700">
                      (-{it.discountPercentage}%)
                    </span>
                  )}
                </td>
                <td className="py-3 px-3 text-center font-medium">{it.quantity}</td>
                <td className="py-3 px-3 text-right font-mono">
                  ${Number(it.unitPrice || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold">
                  ${Number(it.totalPrice || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totales */}
        <div className="flex justify-end pt-2 border-t border-slate-200">
          <div className="w-64 space-y-1 text-right">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal:</span>
              <span className="font-mono font-bold">
                ${Number(quote.subtotal || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>IVA (16%):</span>
              <span className="font-mono font-bold">
                ${Number(quote.taxAmount || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Flete / Envío:</span>
              <span className="font-mono font-bold">
                ${Number(quote.shippingAmount || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-base font-black text-slate-900 border-t border-slate-200 pt-1.5">
              <span>Total:</span>
              <span className="font-mono text-emerald-700">
                ${Number(quote.total || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}{" "}
                {quote.currency || "MXN"}
              </span>
            </div>
          </div>
        </div>

        {quote.notes && (
          <div className="p-3 bg-slate-50 rounded-xl text-slate-600 text-[11px] italic">
            <b>Observaciones:</b> {quote.notes}
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
          >
            Cerrar
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl font-bold flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enviar por WhatsApp
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isDownloadingPdf ? "Generando PDF..." : "Descargar PDF Oficial"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
