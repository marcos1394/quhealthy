"use client";

/* eslint-disable react-doctor/no-giant-component */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  CalendarCheck,
  Users,
  Activity,
  UserCheck,
  Shield,
  Search,
  RefreshCw,
  FileText,
  ArrowUpDown,
  XCircle,
  CheckCircle2,
  Building2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { toast } from "react-toastify";
import { KpiCard } from "../components/KpiCard";
import { AdminKycDossierModal } from "../components/AdminKycDossierModal";
import {
  AdminDashboardDTO,
  AdminKycPipelineRowDTO,
  ProviderAdminDTO,
  adminService,
} from "@/services/admin.service";

interface TabMedicalOperationsProps {
  dashboard: AdminDashboardDTO | null;
  providers: ProviderAdminDTO[];
  onRefreshProviders: () => void;
}

type StatusFilter =
  | "ALL"
  | "NEEDS_REVIEW"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "INACTIVE"
  | "SUPPLIERS"
  | "SUSPENDED";

type SortMode = "NEWEST" | "OLDEST" | "DOCS_FIRST" | "NAME_ASC";

function formatShortDate(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function mapFallbackProviders(providers: ProviderAdminDTO[]): AdminKycPipelineRowDTO[] {
  return providers.map((p) => ({
    id: p.id,
    fullName: p.fullName,
    email: p.email,
    phone: p.phone,
    role: "PROVIDER",
    specialty: p.specialty || "Médico General",
    licenseNumber: p.licenseNumber,
    status: p.status,
    emailVerified: p.status === "ACTIVE",
    onboardingStatus: p.onboardingStatus || "PENDING",
    onboardingComplete: p.onboardingComplete,
    kycStatus: p.onboardingComplete ? "APPROVED" : "PENDING",
    licenseStatus: "PENDING",
    fiscalStatus: "PENDING",
    documentsCount: 0,
    pendingDocumentsCount: 0,
    isSupplierOrg: false,
    supplierDocumentsCount: 0,
    createdAt: p.createdAt,
  }));
}

export const TabMedicalOperations: React.FC<TabMedicalOperationsProps> = ({
  dashboard,
  providers,
  onRefreshProviders,
}) => {
  const [pipeline, setPipeline] = useState<AdminKycPipelineRowDTO[]>(() =>
    mapFallbackProviders(providers)
  );
  const [isLoadingPipeline, setIsLoadingPipeline] = useState(false);
  const [filterStatus, setFilterStatus] = useState<StatusFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortMode>("NEWEST");
  const [searchTerm, setSearchTerm] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [selectedDossierProvider, setSelectedDossierProvider] =
    useState<AdminKycPipelineRowDTO | null>(null);

  const loadPipeline = useCallback(async () => {
    setIsLoadingPipeline(true);
    try {
      const rows = await adminService.getKycPipeline();
      if (Array.isArray(rows) && rows.length > 0) {
        setPipeline(rows);
      }
    } catch {
      setPipeline((prev) =>
        prev.length > 0 ? prev : mapFallbackProviders(providers)
      );
    } finally {
      setIsLoadingPipeline(false);
    }
  }, [providers]);

  useEffect(() => {
    let active = true;
    adminService
      .getKycPipeline()
      .then((rows) => {
        if (active && Array.isArray(rows) && rows.length > 0) {
          setPipeline(rows);
        }
      })
      .catch(() => {
        if (active) {
          setPipeline((prev) =>
            prev.length > 0 ? prev : mapFallbackProviders(providers)
          );
        }
      });
    return () => {
      active = false;
    };
  }, [providers]);

  const handleRefreshAll = () => {
    loadPipeline();
    onRefreshProviders();
  };

  const rows: AdminKycPipelineRowDTO[] = useMemo(() => {
    const source = pipeline.length > 0 ? pipeline : [];
    return source;
  }, [pipeline]);

  const counts = useMemo(() => {
    const isRejected = (p: AdminKycPipelineRowDTO) =>
      p.kycStatus === "REJECTED" ||
      p.onboardingStatus === "REJECTED" ||
      p.supplierOrgStatus === "REJECTED";
    const totalDocs = (p: AdminKycPipelineRowDTO) =>
      (p.documentsCount || 0) + (p.supplierDocumentsCount || 0);
    const needsReview = (p: AdminKycPipelineRowDTO) =>
      (!p.onboardingComplete &&
        p.status !== "INACTIVE" &&
        (totalDocs(p) > 0 ||
          p.pendingDocumentsCount > 0 ||
          p.supplierOrgStatus === "PENDING_REVIEW")) ||
      p.onboardingStatus === "PENDING_REVIEW" ||
      p.onboardingStatus === "MANUAL_REVIEW_NEEDED";

    return {
      ALL: rows.length,
      NEEDS_REVIEW: rows.filter(needsReview).length,
      PENDING: rows.filter((p) => !p.onboardingComplete && !isRejected(p)).length,
      APPROVED: rows.filter((p) => p.onboardingComplete).length,
      REJECTED: rows.filter(isRejected).length,
      INACTIVE: rows.filter((p) => p.status === "INACTIVE" || !p.emailVerified).length,
      SUPPLIERS: rows.filter((p) => p.isSupplierOrg || p.role === "SUPPLIER").length,
      SUSPENDED: rows.filter((p) => p.status === "SUSPENDED").length,
    };
  }, [rows]);

  const filteredProviders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const isRejected = (p: AdminKycPipelineRowDTO) =>
      p.kycStatus === "REJECTED" ||
      p.onboardingStatus === "REJECTED" ||
      p.supplierOrgStatus === "REJECTED";
    const totalDocs = (p: AdminKycPipelineRowDTO) =>
      (p.documentsCount || 0) + (p.supplierDocumentsCount || 0);

    const filtered = rows.filter((p) => {
      const matchesSearch =
        !q ||
        p.fullName.toLowerCase().includes(q) ||
        (p.businessName && p.businessName.toLowerCase().includes(q)) ||
        p.email.toLowerCase().includes(q) ||
        (p.specialty && p.specialty.toLowerCase().includes(q)) ||
        (p.licenseNumber && p.licenseNumber.toLowerCase().includes(q)) ||
        (p.rfc && p.rfc.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      switch (filterStatus) {
        case "NEEDS_REVIEW":
          return (
            (!p.onboardingComplete &&
              p.status !== "INACTIVE" &&
              (totalDocs(p) > 0 ||
                p.pendingDocumentsCount > 0 ||
                p.supplierOrgStatus === "PENDING_REVIEW")) ||
            p.onboardingStatus === "PENDING_REVIEW" ||
            p.onboardingStatus === "MANUAL_REVIEW_NEEDED"
          );
        case "PENDING":
          return !p.onboardingComplete && !isRejected(p);
        case "APPROVED":
          return p.onboardingComplete;
        case "REJECTED":
          return isRejected(p);
        case "INACTIVE":
          return p.status === "INACTIVE" || !p.emailVerified;
        case "SUPPLIERS":
          return p.isSupplierOrg || p.role === "SUPPLIER";
        case "SUSPENDED":
          return p.status === "SUSPENDED";
        default:
          return true;
      }
    });

    return [...filtered].sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (sortBy === "NEWEST") return timeB - timeA;
      if (sortBy === "OLDEST") return timeA - timeB;
      if (sortBy === "DOCS_FIRST") {
        const docsDiff =
          b.documentsCount +
          b.supplierDocumentsCount -
          (a.documentsCount + a.supplierDocumentsCount);
        return docsDiff !== 0 ? docsDiff : timeB - timeA;
      }
      return a.fullName.localeCompare(b.fullName, "es");
    });
  }, [rows, searchTerm, filterStatus, sortBy]);

  const handleForceApprove = async (prov: AdminKycPipelineRowDTO) => {
    try {
      setProcessingId(prov.id);
      await adminService.forceApproveKYC(prov.id);
      toast.success(
        `KYC aprobado y correo de confirmación enviado a ${prov.email}.`
      );
      handleRefreshAll();
    } catch {
      toast.error("Error al aprobar KYC.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleFixStatus = async (
    providerId: number,
    action: "COMPLETE_ONBOARDING" | "ACTIVATE" | "SUSPEND"
  ) => {
    try {
      setProcessingId(providerId);
      await adminService.fixProviderStatus(providerId, action);
      toast.success(`Estado actualizado a ${action}.`);
      handleRefreshAll();
    } catch {
      toast.error("Error al actualizar estado del médico.");
    } finally {
      setProcessingId(null);
    }
  };

  const completed = dashboard?.completedAppointmentsThisMonth ?? 0;
  const cancelled = dashboard?.cancelledAppointmentsThisMonth ?? 0;
  const noShow = dashboard?.noShowAppointmentsThisMonth ?? 0;
  const totalEvaluated = completed + cancelled + noShow;
  const attendanceRate =
    totalEvaluated > 0
      ? `${((completed / totalEvaluated) * 100).toFixed(1)}%`
      : "No disponible";

  const appointmentStatusData = [
    { name: "Completadas", cantidad: completed, color: "#10b981" },
    { name: "Canceladas", cantidad: cancelled, color: "#f43f5e" },
    { name: "No-Show", cantidad: noShow, color: "#f59e0b" },
  ];

  const filterPills: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: "ALL", label: "Todos", count: counts.ALL },
    { id: "NEEDS_REVIEW", label: "Por Revisar", count: counts.NEEDS_REVIEW },
    { id: "PENDING", label: "Pendiente KYC", count: counts.PENDING },
    { id: "APPROVED", label: "KYC Aprobado", count: counts.APPROVED },
    { id: "REJECTED", label: "Rechazados", count: counts.REJECTED },
    { id: "INACTIVE", label: "Sin Verificar Correo", count: counts.INACTIVE },
    { id: "SUPPLIERS", label: "Insumos Médicos", count: counts.SUPPLIERS },
    { id: "SUSPENDED", label: "Suspendidos", count: counts.SUSPENDED },
  ];

  return (
    <div className="space-y-6">
      {/* Top Medical Operations KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Citas Hoy"
          value={dashboard ? dashboard.appointmentsToday : "No disponible"}
          subtext="Consultas agendadas para hoy"
          icon={Activity}
          variant="blue"
        />
        <KpiCard
          title="Citas Este Mes"
          value={dashboard ? dashboard.appointmentsThisMonth : "No disponible"}
          subtext="Total agendadas en el periodo actual"
          icon={CalendarCheck}
          variant="purple"
        />
        <KpiCard
          title="Médicos Activos"
          value={dashboard ? dashboard.activeProvidersThisMonth : "No disponible"}
          subtext="Con citas y agenda activa"
          icon={Users}
          variant="emerald"
        />
        <KpiCard
          title="Nuevos Médicos (Mes)"
          value={dashboard ? dashboard.newProvidersThisMonth : "No disponible"}
          subtext="En proceso de onboarding"
          icon={UserCheck}
          variant="indigo"
        />
      </div>

      {/* Appointment Fulfillment & Health Chart */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">
              Estado de Cumplimiento de Citas (Mes Actual)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tasa de éxito de consultas vs cancelaciones y ausencias (No-Show).
            </p>
          </div>
          <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
            Tasa de Asistencia: {attendanceRate}
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={appointmentStatusData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} />
              <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={100} />
              <RechartsTooltip />
              <Bar dataKey="cantidad" radius={[0, 6, 6, 0]}>
                {appointmentStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Provider KYC & Licensing Verification Pipeline */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-500" />
              Pipeline de Onboarding & Verificación KYC
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Revisa documentos adjuntados, ordena por fecha, aprueba o rechaza con notificación automática por correo.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={isLoadingPipeline}
            className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingPipeline ? "animate-spin" : ""}`} />
            Actualizar Lista
          </button>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {filterPills.map((pill) => {
            const active = filterStatus === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilterStatus(pill.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all border ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-700"
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Date Sort */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre, negocio, correo, especialidad, cédula o RFC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-medical-500/20 focus:border-medical-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              aria-label="Ordenar proveedores"
              className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 text-slate-700 font-medium focus:outline-none w-full sm:w-auto"
            >
              <option value="NEWEST">Más recientes primero</option>
              <option value="OLDEST">Más antiguos primero</option>
              <option value="DOCS_FIRST">Con documentos primero</option>
              <option value="NAME_ASC">Nombre (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="text-[11px] uppercase bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 rounded-tl-xl">Proveedor / Especialidad</th>
                <th className="px-3 py-3">Registro</th>
                <th className="px-3 py-3">Cédula / RFC</th>
                <th className="px-3 py-3">Documentos</th>
                <th className="px-3 py-3">Estado KYC</th>
                <th className="px-3 py-3">Cuenta</th>
                <th className="px-4 py-3 text-right rounded-tr-xl">Acción</th>
              </tr>
            </thead>
            <tbody>
              {filteredProviders.map((prov) => {
                const totalDocs =
                  (prov.documentsCount || 0) + (prov.supplierDocumentsCount || 0);
                const isRejected =
                  prov.kycStatus === "REJECTED" ||
                  prov.onboardingStatus === "REJECTED" ||
                  prov.supplierOrgStatus === "REJECTED";
                const isPending = !prov.onboardingComplete;
                const isProcessing = processingId === prov.id;

                return (
                  <tr
                    key={prov.id}
                    className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">
                          {prov.businessName || prov.fullName}
                        </span>
                        {(prov.isSupplierOrg || prov.role === "SUPPLIER") && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            <Building2 className="w-2.5 h-2.5" />
                            INSUMOS
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 block">
                        {prov.specialty || "Médico General"} • {prov.email}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[11px] text-slate-500 whitespace-nowrap">
                      {formatShortDate(prov.createdAt)}
                    </td>
                    <td className="px-3 py-3.5 font-mono text-[11px] text-slate-700">
                      {prov.licenseNumber || prov.rfc || (
                        <span className="text-amber-600 font-sans italic">
                          No cargada
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedDossierProvider(prov)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          totalDocs > 0
                            ? "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200"
                        }`}
                      >
                        <FileText className="w-3 h-3" />
                        <span>
                          {totalDocs > 0
                            ? `Ver ${totalDocs} doc${totalDocs === 1 ? "" : "s"}`
                            : "Sin docs"}
                        </span>
                      </button>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                          prov.onboardingComplete
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : isRejected
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {prov.onboardingComplete
                          ? "KYC APROBADO"
                          : isRejected
                          ? "RECHAZADO"
                          : "PENDIENTE REVISIÓN"}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          prov.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : prov.status === "INACTIVE"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {prov.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {isPending ? (
                          <>
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleForceApprove(prov)}
                              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition-all shadow-xs disabled:opacity-50"
                              title="Aprobar KYC y notificar por correo al proveedor"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {isProcessing ? "..." : "Aprobar"}
                            </button>
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => setSelectedDossierProvider(prov)}
                              className="inline-flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition-all disabled:opacity-50"
                              title="Revisar expediente o rechazar con motivo"
                            >
                              <XCircle className="w-3 h-3" />
                              Revisar / Rechazar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              handleFixStatus(
                                prov.id,
                                prov.status === "ACTIVE" ? "SUSPEND" : "ACTIVATE"
                              )
                            }
                            className={`font-semibold px-3 py-1.5 rounded-lg text-[11px] transition-all ${
                              prov.status === "ACTIVE"
                                ? "bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                            }`}
                          >
                            {prov.status === "ACTIVE" ? "Suspender" : "Reactivar"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProviders.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-400 bg-slate-50 rounded-b-xl"
                  >
                    {isLoadingPipeline
                      ? "Cargando pipeline KYC..."
                      : "No hay proveedores que coincidan con los filtros seleccionados."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Expediente KYC y Revisión de Documentos */}
      <AdminKycDossierModal
        provider={selectedDossierProvider}
        onClose={() => setSelectedDossierProvider(null)}
        onActionCompleted={handleRefreshAll}
      />
    </div>
  );
};
