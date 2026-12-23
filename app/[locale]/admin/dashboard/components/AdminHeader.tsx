"use client";

import React from "react";
import { ShieldCheck, RefreshCw, LogOut, Menu, Download, FileText } from "lucide-react";

interface AdminHeaderProps {
  selectedPeriod: "24h" | "7d" | "30d" | "month" | "90d";
  onSelectPeriod: (period: "24h" | "7d" | "30d" | "month" | "90d") => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onExportPdf?: () => void;
  isExportingPdf?: boolean;
  onExportReport?: () => void;
  isExportingReport?: boolean;
  onLogout: () => void;
  adminEmail?: string;
  onToggleMobileMenu?: () => void;
  isMobileOpen?: boolean;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  selectedPeriod,
  onSelectPeriod,
  onRefresh,
  isRefreshing,
  onExportPdf,
  isExportingPdf = false,
  onExportReport,
  isExportingReport = false,
  onLogout,
  onToggleMobileMenu,
  isMobileOpen = false,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      {/* Brand & Live status */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
        <div className="flex items-center gap-2.5">
          {/* Mobile menu trigger */}
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 border border-slate-200 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none transition-all"
            aria-label={isMobileOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            aria-expanded={isMobileOpen}
            aria-controls="admin-mobile-sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-medical-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                QuHealthy Command Center
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Live
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              Product Owner Command Center · SEO, GA4, Meta & Operaciones
            </p>
          </div>
        </div>
      </div>

      {/* Date filter, Refresh & Actions */}
      <div className="flex items-center flex-wrap gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
        {/* Date pills */}
        <div
          role="tablist"
          aria-label="Filtro de período de tiempo"
          className="bg-slate-100/90 p-1 rounded-xl flex items-center border border-slate-200/60 text-xs font-semibold text-slate-600"
        >
          {([
            { id: "24h" as const, label: "24h", ariaLabel: "Filtrar por últimas 24 horas" },
            { id: "7d" as const, label: "7D", ariaLabel: "Filtrar por últimos 7 días" },
            { id: "30d" as const, label: "30D", ariaLabel: "Filtrar por últimos 30 días" },
            { id: "month" as const, label: "Este Mes", ariaLabel: "Filtrar por este mes" },
          ]).map((option, idx, arr) => {
            const isSelected = selectedPeriod === option.id;
            return (
              <button
                key={option.id}
                role="tab"
                aria-selected={isSelected}
                aria-label={option.ariaLabel}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onSelectPeriod(option.id)}
                onKeyDown={(e) => {
                  let targetIdx = -1;
                  if (e.key === "ArrowRight") {
                    e.preventDefault();
                    targetIdx = (idx + 1) % arr.length;
                  } else if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    targetIdx = (idx - 1 + arr.length) % arr.length;
                  } else if (e.key === "Home") {
                    e.preventDefault();
                    targetIdx = 0;
                  } else if (e.key === "End") {
                    e.preventDefault();
                    targetIdx = arr.length - 1;
                  }
                  if (targetIdx >= 0) {
                    onSelectPeriod(arr[targetIdx].id);
                    const buttons = e.currentTarget.closest('[role="tablist"]')?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                    if (buttons && buttons[targetIdx]) {
                      buttons[targetIdx].focus();
                    }
                  }
                }}
                className={`px-3 py-1.5 rounded-lg transition-all focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none ${
                  isSelected
                    ? "bg-white text-slate-900 shadow-sm font-bold"
                    : "hover:text-slate-900"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Export Executive Report (PDF - Primary) */}
        {onExportPdf && (
          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingPdf}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-sm focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60 cursor-pointer"
            aria-label="Exportar reporte ejecutivo en PDF"
            aria-busy={isExportingPdf}
            title="Descargar reporte ejecutivo visual en PDF (Funnels, IAs, palabras clave Google, finanzas y costos GCP)"
          >
            <FileText className={`w-3.5 h-3.5 ${isExportingPdf ? "animate-pulse" : ""}`} />
            <span className="hidden sm:inline">
              {isExportingPdf ? "Generando PDF..." : "Reporte PDF"}
            </span>
          </button>
        )}

        {/* Export Raw Data (.xlsx - Secondary) */}
        {onExportReport && (
          <button
            type="button"
            onClick={onExportReport}
            disabled={isExportingReport}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-2xs focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none disabled:opacity-60 cursor-pointer"
            aria-label="Exportar datos crudos en Excel"
            aria-busy={isExportingReport}
            title="Descargar tablas completas en Excel (.xlsx)"
          >
            <Download className={`w-3.5 h-3.5 ${isExportingReport ? "animate-bounce" : ""}`} />
            <span className="hidden md:inline">
              {isExportingReport ? "Excel..." : "Excel"}
            </span>
          </button>
        )}

        {/* Sync Button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all border border-slate-200/80 bg-white focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none disabled:opacity-50"
          aria-label="Actualizar datos"
          aria-busy={isRefreshing}
          title="Actualizar datos"
        >
          <RefreshCw
            className={`w-4 h-4 ${isRefreshing ? "animate-spin text-medical-600" : ""}`}
          />
        </button>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-sm focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 focus-visible:outline-none"
          aria-label="Cerrar sesión"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Cerrar Sesión</span>
        </button>
      </div>
    </header>
  );
};
