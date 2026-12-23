"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  X,
  FileText,
  ExternalLink,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Mail,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  AdminKycDossierDTO,
  AdminKycDocumentDTO,
  AdminKycPipelineRowDTO,
  adminService,
} from "@/services/admin.service";

interface AdminKycDossierModalProps {
  provider: AdminKycPipelineRowDTO | null;
  onClose: () => void;
  onActionCompleted: () => void;
}

const DOC_LABELS: Record<string, string> = {
  INE_FRONT: "INE / Identificación (Frente)",
  INE_BACK: "INE / Identificación (Reverso)",
  PASSPORT: "Pasaporte",
  SELFIE: "Selfie Biométrica",
  PROFESSIONAL_LICENSE: "Cédula Profesional (DGP)",
  SPECIALTY_LICENSE: "Cédula de Especialidad",
  TAX_CERTIFICATE: "Constancia de Situación Fiscal (SAT)",
  ACTA_CONSTITUTIVA: "Acta Constitutiva",
  CSD_CERTIFICATE: "Certificado CSD (.cer)",
  CSD_KEY: "Llave Privada CSD (.key)",
  COFEPRIS_LICENSE: "Aviso / Licencia COFEPRIS",
  SANITARY_NOTICE: "Aviso de Funcionamiento Sanitario",
};

function isImageDocument(doc: AdminKycDocumentDTO): boolean {
  const target = (doc.fileName || doc.previewUrl || "").toLowerCase();
  return /\.(png|jpe?g|webp|gif)(\?|$)/i.test(target);
}

export const AdminKycDossierModal: React.FC<AdminKycDossierModalProps> = ({
  provider,
  onClose,
  onActionCompleted,
}) => {
  const [dossier, setDossier] = useState<AdminKycDossierDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rejectMode, setRejectMode] = useState<{
    documentId?: number;
    source?: "PROVIDER_DOC" | "SUPPLIER_DOC";
    label: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const loadDossier = useCallback(async () => {
    if (!provider) return;
    setLoading(true);
    try {
      const data = await adminService.getProviderKycDossier(provider.id);
      setDossier(data);
    } catch {
      toast.error("No se pudo cargar el expediente de documentos.");
    } finally {
      setLoading(false);
    }
  }, [provider]);

  useEffect(() => {
    if (provider) {
      setRejectMode(null);
      setRejectReason("");
      loadDossier();
    }
  }, [provider, loadDossier]);

  if (!provider) return null;

  const activeProvider = dossier?.provider || provider;
  const documents = dossier?.documents || [];

  const handleApproveGlobal = async () => {
    setSubmitting(true);
    try {
      await adminService.forceApproveKYC(activeProvider.id);
      toast.success(
        `KYC aprobado. Se envió correo de confirmación a ${activeProvider.email}.`
      );
      await loadDossier();
      onActionCompleted();
    } catch {
      toast.error("Error al aprobar el KYC del proveedor.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveDocument = async (doc: AdminKycDocumentDTO) => {
    setSubmitting(true);
    try {
      await adminService.reviewProviderDocument(
        activeProvider.id,
        doc.id,
        "APPROVE",
        doc.source
      );
      toast.success(
        `Documento aprobado y notificación enviada a ${activeProvider.email}.`
      );
      await loadDossier();
      onActionCompleted();
    } catch {
      toast.error("Error al aprobar el documento.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectMode) return;
    if (!rejectReason.trim()) {
      toast.error("Escribe el motivo del rechazo para que el proveedor sepa qué corregir.");
      return;
    }
    setSubmitting(true);
    try {
      if (rejectMode.documentId && rejectMode.source) {
        await adminService.reviewProviderDocument(
          activeProvider.id,
          rejectMode.documentId,
          "REJECT",
          rejectMode.source,
          rejectReason.trim()
        );
      } else {
        await adminService.rejectProviderKyc(activeProvider.id, rejectReason.trim());
      }
      toast.success(
        `Rechazo registrado. Se envió correo con el motivo a ${activeProvider.email}.`
      );
      setRejectMode(null);
      setRejectReason("");
      await loadDossier();
      onActionCompleted();
    } catch {
      toast.error("No se pudo registrar el rechazo.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Expediente KYC y documentos"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-slate-900">
                Expediente KYC · {activeProvider.businessName || activeProvider.fullName}
              </h3>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  activeProvider.onboardingComplete
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : activeProvider.kycStatus === "REJECTED" ||
                      activeProvider.onboardingStatus === "REJECTED"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {activeProvider.onboardingComplete
                  ? "KYC APROBADO"
                  : activeProvider.kycStatus === "REJECTED" ||
                    activeProvider.onboardingStatus === "REJECTED"
                  ? "RECHAZADO"
                  : "PENDIENTE REVISIÓN"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {activeProvider.fullName} • {activeProvider.email}
              {activeProvider.phone ? ` • ${activeProvider.phone}` : ""}
              {activeProvider.licenseNumber
                ? ` • Cédula: ${activeProvider.licenseNumber}`
                : ""}
              {activeProvider.rfc ? ` • RFC: ${activeProvider.rfc}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
            aria-label="Cerrar expediente"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
              <span>Cargando documentos y enlaces seguros...</span>
            </div>
          ) : documents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-2">
              <AlertTriangle className="w-7 h-7 text-amber-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">
                Este proveedor aún no ha adjuntado documentos
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No existen archivos cargados en <code>provider_documents</code> ni en{" "}
                <code>supplier_documents</code> todavía. Puedes aprobar manualmente o
                rechazar solicitando que suba su documentación.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((doc) => {
                const docLabel = DOC_LABELS[doc.documentType] || doc.documentType;
                const isApproved =
                  doc.verificationStatus === "APPROVED" ||
                  doc.verificationStatus === "VERIFIED";
                const isRejected = doc.verificationStatus === "REJECTED";

                return (
                  <div
                    key={`${doc.source}-${doc.id}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3 shadow-xs"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-900 block">
                            {docLabel}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate block">
                            {doc.fileName || "Archivo adjunto"}
                            {doc.documentNumber ? ` · No. ${doc.documentNumber}` : ""}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            isApproved
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : isRejected
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {doc.verificationStatus}
                        </span>
                      </div>

                      {/* Preview */}
                      {doc.previewUrl ? (
                        isImageDocument(doc) ? (
                          <a
                            href={doc.previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block rounded-lg overflow-hidden border border-slate-200 bg-slate-50 hover:opacity-95 transition-opacity"
                          >
                            <Image
                              src={doc.previewUrl}
                              alt={docLabel}
                              width={480}
                              height={240}
                              unoptimized
                              className="w-full h-40 object-cover"
                            />
                          </a>
                        ) : (
                          <a
                            href={doc.previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
                          >
                            <span className="flex items-center gap-2 truncate">
                              <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                              <span className="truncate">
                                Abrir documento adjunto ({doc.fileName || "PDF"})
                              </span>
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                          </a>
                        )
                      ) : (
                        <div className="text-[11px] text-slate-400 italic bg-slate-50 rounded-lg px-3 py-2">
                          URL temporal no disponible para este archivo.
                        </div>
                      )}

                      {/* Extracted AI metadata */}
                      {doc.extractedData && Object.keys(doc.extractedData).length > 0 && (
                        <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5 text-[11px] text-slate-600 space-y-1">
                          <span className="font-semibold text-slate-700 block">
                            Datos detectados por IA:
                          </span>
                          <div className="grid grid-cols-1 gap-0.5">
                            {Object.entries(doc.extractedData)
                              .filter(([, val]) => val !== null && val !== "" && typeof val !== "object")
                              .slice(0, 5)
                              .map(([key, val]) => (
                                <div key={key} className="truncate">
                                  <span className="text-slate-400">{key}:</span>{" "}
                                  <span className="font-medium text-slate-800">
                                    {String(val)}
                                  </span>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      {doc.rejectionReason && (
                        <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-800">
                          <strong>Motivo previo:</strong> {doc.rejectionReason}
                        </div>
                      )}
                    </div>

                    {/* Per-document actions */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      {doc.previewUrl ? (
                        <a
                          href={doc.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Ver completo
                        </a>
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleApproveDocument(doc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold border border-emerald-200 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Aprobar
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            setRejectMode({
                              documentId: doc.id,
                              source: doc.source,
                              label: docLabel,
                            });
                            setRejectReason(doc.rejectionReason || "");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold border border-rose-200 disabled:opacity-50"
                        >
                          <XCircle className="w-3 h-3" />
                          Rechazar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Rejection form */}
          {rejectMode && (
            <form
              onSubmit={handleConfirmReject}
              className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900">
                  Rechazar {rejectMode.label} y notificar por correo a {activeProvider.email}
                </span>
                <button
                  type="button"
                  onClick={() => setRejectMode(null)}
                  className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                >
                  Cancelar
                </button>
              </div>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Ej: La foto de tu cédula profesional aparece borrosa o incompleta. Por favor súbela nuevamente en buena iluminación..."
                className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {submitting ? "Enviando..." : "Confirmar rechazo y notificar"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            Al aprobar o rechazar se enviará un correo automático al proveedor.
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                setRejectMode({
                  label: "Expediente KYC completo",
                })
              }
              className="inline-flex items-center gap-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              Rechazar KYC
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleApproveGlobal}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {submitting ? "Procesando..." : "Aprobar KYC y Notificar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
