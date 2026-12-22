import React from "react";
import { Star, ShieldCheck, MessageSquareQuote, CheckCircle2 } from "lucide-react";

export interface PublicProductReview {
  id: number;
  rating: number;
  comment?: string;
  isVerified?: boolean;
  verified?: boolean;
  providerResponse?: string;
  responseAt?: string;
  createdAt?: string;
}

export interface PublicProductReviewStats {
  averageRating: number;
  totalReviews: number;
  verifiedReviewCount?: number;
}

interface ProductReviewsSectionProps {
  itemName: string;
  providerName?: string;
  stats: PublicProductReviewStats;
  reviews: PublicProductReview[];
}

function formatReviewDate(raw?: string): string {
  if (!raw) return "";
  const hasTz = /(Z|[+-]\d{2}(:\d{2})?)$/.test(raw);
  const d = new Date(hasTz ? raw : `${raw}Z`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ProductReviewsSection({
  itemName,
  providerName,
  stats,
  reviews,
}: ProductReviewsSectionProps) {
  const total = stats?.totalReviews || reviews.length || 0;
  const avg = stats?.averageRating || 0;
  const verifiedCount =
    stats?.verifiedReviewCount ??
    reviews.filter((r) => Boolean(r.isVerified ?? r.verified)).length;

  return (
    <section
      id="resenas-producto"
      className="rounded-3xl bg-white dark:bg-[#0c0c0c] border border-gray-200/80 dark:border-gray-800 p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Reseñas Verificadas de Compradores</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
            Opiniones sobre {itemName}
          </h2>
        </div>

        {total > 0 ? (
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 shrink-0">
            <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">
              {Number(avg).toFixed(1)}
            </span>
            <div className="space-y-0.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= Math.round(avg)
                        ? "fill-amber-400 text-amber-400"
                        : "text-gray-300 dark:text-gray-700"
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                {total} {total === 1 ? "reseña" : "reseñas"}
                {verifiedCount > 0 ? ` · ${verifiedCount} verificadas` : ""}
              </p>
            </div>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/40 text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Compra 100 % verificada en QuHealthy</span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl bg-gray-50/80 dark:bg-[#121212] border border-gray-100 dark:border-gray-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <MessageSquareQuote className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                Aún no hay reseñas para este producto
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-xl">
                Solo compradores con pedido entregado en QuHealthy pueden publicar una reseña verificada. Al recibir tu pedido podrás calificar la calidad del insumo, el empaque y el tiempo de entrega desde tu panel de Mis Pedidos.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((review) => {
            const verified = Boolean(review.isVerified ?? review.verified);
            return (
              <article
                key={review.id}
                className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-[#111] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= (review.rating || 0)
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-300 dark:text-gray-700"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {verified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/50 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="w-3 h-3" />
                        Compra verificada
                      </span>
                    )}
                    {review.createdAt && (
                      <span className="text-[11px] font-medium text-gray-400">
                        {formatReviewDate(review.createdAt)}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  {review.comment || "Excelente producto y servicio verificado."}
                </p>

                {review.providerResponse && (
                  <div className="rounded-xl bg-white dark:bg-[#0a0a0a] border border-gray-200/70 dark:border-gray-800 p-3 space-y-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Respuesta de {providerName || "Proveedor"}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                      {review.providerResponse}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
