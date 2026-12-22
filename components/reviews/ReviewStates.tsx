"use client";

/* eslint-disable react-doctor/button-has-type */

import React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertCircle, ArrowLeft, CheckCircle2, ExternalLink, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { QhSpinner } from "@/components/ui/QhSpinner";

export function ReviewLoader() {
  const t = useTranslations("PatientReviews");

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0a] flex flex-col items-center justify-center p-6 font-sans select-none transition-colors">
      <QhSpinner size="lg" className="text-emerald-600 dark:text-emerald-400" />
      <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 mt-4 animate-pulse">
        {t("loading_validation")}
      </p>
    </div>
  );
}

export function ReviewError({ message }: { message: string }) {
  const t = useTranslations("PatientReviews");
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0a] flex items-center justify-center p-6 font-sans select-none transition-colors">
      <div className="max-w-md w-full border border-gray-100 dark:border-gray-800 bg-white dark:bg-[#0a0a0a] p-8 text-center rounded-3xl shadow-2xs space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto shadow-2xs">
          <AlertCircle className="w-7 h-7" strokeWidth={2} />
        </div>

        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            {t("error_title")}
          </h2>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 leading-relaxed">
            {message}
          </p>
        </div>

        <Button
          type="button"
          onClick={() => router.push("/patient/dashboard")}
          className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white h-11 text-xs font-bold transition-all shadow-xs border-0 cursor-pointer flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2} />
          <span>{t("btn_back_home")}</span>
        </Button>
      </div>
    </div>
  );
}

export function ReviewSuccess({
  rating,
  entityType,
}: {
  rating: number;
  entityType?: string;
}) {
  const router = useRouter();
  const isHighRating = rating >= 4;
  const trustpilotUrl =
    process.env.NEXT_PUBLIC_TRUSTPILOT_REVIEW_URL ||
    "https://es.trustpilot.com/evaluate/quhealthy.org";
  const googleReviewUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || "";
  const isOrder = entityType === "ORDER" || entityType === "PRODUCT";

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-[#050505] flex items-center justify-center p-6 font-sans transition-colors">
      <div className="max-w-lg w-full border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0a0a0a] p-8 text-center rounded-3xl shadow-sm space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" strokeWidth={2} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={
                  star <= rating
                    ? "w-5 h-5 fill-amber-400 text-amber-400"
                    : "w-5 h-5 text-gray-300 dark:text-gray-700"
                }
              />
            ))}
          </div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            ¡Gracias por tu calificación verificada!
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            {isOrder
              ? "Tu reseña ayuda a otros médicos, clínicas y compradores en México a elegir insumos médicos con total confianza."
              : "Tu opinión ayuda a otros pacientes a elegir especialistas confiables en QuHealthy."}
          </p>
        </div>

        {isHighRating && (
          <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/20 p-5 text-left space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              ¿Nos ayudas 20 segundos más? (Opcional)
            </p>
            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
              Como calificaste tu experiencia con {rating} estrellas, compartir tu reseña pública ayuda a que más profesionales de la salud conozcan QuHealthy.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={trustpilotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold transition-colors"
              >
                <span>Compartir en Trustpilot</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {googleReviewUrl && (
                <a
                  href={googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 hover:border-emerald-500 px-4 py-2 text-xs font-semibold transition-colors"
                >
                  <span>Opinar en Google</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}

        <Button
          type="button"
          onClick={() => router.push("/patient/dashboard/reviews")}
          className="w-full rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 h-11 text-xs font-bold transition-all border-0 cursor-pointer flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2} />
          <span>Ir a mis reseñas</span>
        </Button>
      </div>
    </div>
  );
}