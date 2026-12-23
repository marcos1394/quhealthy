"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Filter,
  Send,
  Download,
  MessageCircle,
  Eye,
  Sparkles,
} from "lucide-react";
import { toast } from "react-toastify";
import { QhSpinner } from "@/components/ui/QhSpinner";
import { supplierService } from "@/services/supplier.service";
import {
  SupplierOrganization,
  SupplierQuote,
  MedicalProduct,
  SaveSupplierQuotePayload,
} from "@/types/supplier";
import {
  buildSupplierQuoteWhatsAppUrl,
  formatPaymentTerm,
  formatQuoteStatus,
  generateSupplierQuotePdf,
} from "@/lib/pdf/supplierQuotePdf";
import {
  CreateSupplierQuoteModal,
  ViewSupplierQuoteModal,
} from "@/components/supplier/SupplierQuoteModals";

export default function SupplierQuotesPage() {
  const [quotes, setQuotes] = useState<SupplierQuote[]>([]);
  const [products, setProducts] = useState<MedicalProduct[]>([]);
  const [organization, setOrganization] = useState<SupplierOrganization | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [viewQuote, setViewQuote] = useState<SupplierQuote | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [quoteList, prodList, orgProfile] = await Promise.all([
        supplierService.getQuotes(),
        supplierService.getProducts(),
        supplierService.getProfile().catch(() => null),
      ]);
      setQuotes(quoteList);
      setProducts(prodList);
      setOrganization(orgProfile);
    } catch {
      toast.error("Error al cargar las cotizaciones.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateQuote = async (payload: SaveSupplierQuotePayload) => {
    try {
      setIsSaving(true);
      const created = await supplierService.createQuote(payload);
      toast.success("Cotización profesional creada con éxito.");
      setCreateModalOpen(false);
      await loadData();
      setViewQuote(created);
    } catch {
      toast.error("Error al guardar la cotización.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickDownloadPdf = async (quote: SupplierQuote) => {
    try {
      setDownloadingId(quote.id);
      await generateSupplierQuotePdf(quote, organization);
      toast.success(`PDF ${quote.quoteNumber} descargado.`);
    } catch {
      toast.error("No se pudo generar el PDF.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSendQuote = async (id: number) => {
    try {
      await supplierService.sendQuote(id);
      toast.success("Cotización marcada como enviada.");
      loadData();
    } catch {
      toast.error("Error al actualizar el estado de la cotización.");
    }
  };

  const handleAcceptQuote = async (id: number) => {
    try {
      await supplierService.acceptQuote(id);
      toast.success("Cotización marcada como aceptada.");
      loadData();
    } catch {
      toast.error("Error al aceptar la cotización.");
    }
  };

  const handleConvertToPo = async (id: number) => {
    try {
      const po = await supplierService.convertQuoteToPo(id);
      toast.success(`¡Cotización convertida a Orden de Compra ${po.poNumber}!`);
      loadData();
    } catch {
      toast.error("Error al convertir la cotización a orden de compra.");
    }
  };

  const filteredQuotes = quotes.filter((q) => {
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      q.quoteNumber.toLowerCase().includes(term) ||
      (q.buyerOrganizationName && q.buyerOrganizationName.toLowerCase().includes(term));
    const matchesStatus = statusFilter === "ALL" || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div
      style={{ colorScheme: "light" }}
      className="min-h-screen bg-slate-50/70 text-slate-900 p-4 sm:p-6 lg:p-8 font-sans"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Cotizaciones Profesionales PDF & WhatsApp
            </span>
            <span className="text-xs text-slate-400">{quotes.length} Emitidas</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            Cotizaciones & Propuestas Comerciales
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Genera cotizaciones membretadas con tu marca, RFC, descuentos y envío en PDF oficial o WhatsApp en 1 clic.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nueva Cotización Profesional
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs mb-6">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por folio de cotización o nombre de clínica / cliente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 text-slate-700 font-medium focus:outline-none"
          >
            <option value="ALL">Todos los Estados</option>
            <option value="DRAFT">Borrador</option>
            <option value="SENT">Enviada</option>
            <option value="ACCEPTED">Aceptada</option>
            <option value="CONVERTED_TO_PO">Convertida a Orden</option>
            <option value="REJECTED">Rechazada</option>
          </select>
        </div>
      </div>

      {/* Quotes Table */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 flex flex-col items-center">
          <QhSpinner size="lg" className="text-emerald-600" />
          <p className="text-xs font-bold text-slate-500 mt-4 animate-pulse">
            Cargando cotizaciones...
          </p>
        </div>
      ) : filteredQuotes.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-bold text-slate-700">No hay cotizaciones registradas</p>
          <p className="text-xs text-slate-400 mt-1">
            Haz clic en &ldquo;Nueva Cotización Profesional&rdquo; para crear y descargar tu primera propuesta en PDF.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Folio & Fecha</th>
                  <th className="py-3.5 px-4">Comprador / Clínica</th>
                  <th className="py-3.5 px-4">Condiciones</th>
                  <th className="py-3.5 px-4">Partidas</th>
                  <th className="py-3.5 px-4">Total Cotizado</th>
                  <th className="py-3.5 px-4">Estatus</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQuotes.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <span className="font-mono font-extrabold text-indigo-700 text-xs">
                          {q.quoteNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {q.createdAt ? new Date(q.createdAt).toLocaleDateString("es-MX") : ""}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 block">
                          {q.buyerOrganizationName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {q.buyerRfc || q.buyerContactPhone || q.buyerContactEmail || "—"}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <span className="font-semibold text-slate-700 block">
                          {formatPaymentTerm(q.paymentTerms)}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Válida hasta: {q.validUntil || "—"}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-slate-700">
                        {q.items?.length || 0} ítems
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-extrabold text-slate-900 text-xs font-mono">
                        ${Number(q.total || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}{" "}
                        {q.currency || "MXN"}
                      </span>
                      <span className="text-[10px] text-slate-400 block">IVA inc.</span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          q.status === "ACCEPTED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : q.status === "CONVERTED_TO_PO"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : q.status === "SENT"
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {formatQuoteStatus(q.status)}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setViewQuote(q)}
                          className="px-2.5 py-1 text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          Ver
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickDownloadPdf(q)}
                          disabled={downloadingId === q.id}
                          className="px-2.5 py-1 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Download className="w-3 h-3" />
                          {downloadingId === q.id ? "..." : "PDF"}
                        </button>

                        <a
                          href={buildSupplierQuoteWhatsAppUrl(q, organization)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Enviar resumen por WhatsApp"
                          className="px-2.5 py-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1"
                        >
                          <MessageCircle className="w-3 h-3" />
                          WhatsApp
                        </a>

                        {q.status === "DRAFT" && (
                          <button
                            type="button"
                            onClick={() => handleSendQuote(q.id)}
                            className="px-2.5 py-1 text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg text-[11px] font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="w-3 h-3" />
                            Enviar
                          </button>
                        )}

                        {q.status === "SENT" && (
                          <button
                            type="button"
                            onClick={() => handleAcceptQuote(q.id)}
                            className="px-2.5 py-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Aceptar
                          </button>
                        )}

                        {q.status === "ACCEPTED" && (
                          <button
                            type="button"
                            onClick={() => handleConvertToPo(q.id)}
                            className="px-3 py-1 text-white bg-blue-600 hover:bg-blue-700 rounded-lg text-[11px] font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                            Convertir a PO
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {createModalOpen && (
        <CreateSupplierQuoteModal
          open={createModalOpen}
          products={products}
          isSaving={isSaving}
          onClose={() => setCreateModalOpen(false)}
          onSubmit={handleCreateQuote}
        />
      )}

      <ViewSupplierQuoteModal
        quote={viewQuote}
        organization={organization}
        onClose={() => setViewQuote(null)}
      />
    </div>
  );
}
