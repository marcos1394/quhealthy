import React from 'react';
import Link from 'next/link';
import { Star, ShieldCheck, MapPin, Truck, RotateCcw, Phone, Mail, MessageCircle } from 'lucide-react';

interface ProviderProfile {
  providerId: number;
  slug: string;
  displayName: string;
  logoUrl?: string;
  bio?: string;
  averageRating?: number;
  reviewCount?: number;
  address?: string;
  city?: string;
  contactPhone?: string;
  contactEmail?: string;
  whatsappEnabled?: boolean;
  shippingPolicy?: string;
  deliveryTimeMinDays?: number;
  deliveryTimeMaxDays?: number;
  returnPolicy?: string;
  returnWindowDays?: number;
}

function buildWhatsAppUrl(phone?: string, sellerName?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  const normalized = digits.length === 10 ? `52${digits}` : digits;
  const text = encodeURIComponent(
    `Hola ${sellerName || ''}, vi sus insumos médicos en QuHealthy Marketplace y quisiera consultar disponibilidad / envío.`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export function ProviderTrustCard({ provider, locale }: { provider: ProviderProfile | null, locale: string }) {
  if (!provider) return null;

  const minDays = provider.deliveryTimeMinDays ?? 2;
  const maxDays = provider.deliveryTimeMaxDays ?? 5;
  const whatsappUrl =
    provider.whatsappEnabled !== false ? buildWhatsAppUrl(provider.contactPhone, provider.displayName) : null;

  return (
    <div className="mt-6 rounded-3xl border border-gray-200/80 dark:border-gray-800 p-6 bg-white dark:bg-[#0c0c0c] shadow-sm space-y-5">
      <div className="flex items-start gap-4">
        {provider.logoUrl ? (
          <img src={provider.logoUrl} alt={provider.displayName} className="w-16 h-16 rounded-2xl object-cover border border-gray-200 dark:border-gray-700 bg-white" />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0">
            <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">{provider.displayName.charAt(0)}</span>
          </div>
        )}
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Vendido y enviado por
          </p>
          <h3 className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight truncate">
            {provider.displayName}
          </h3>
          <div className="flex items-center gap-1 mt-1 text-sm text-amber-500">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-semibold">{provider.averageRating?.toFixed(1) || '5.0'}</span>
            <span className="text-gray-500 text-xs ml-1">({provider.reviewCount || 0} reseñas)</span>
          </div>
        </div>
      </div>

      {provider.bio && (
        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed">
          {provider.bio}
        </p>
      )}

      {/* Plazo de entrega y devoluciones del proveedor */}
      <div className="space-y-2.5 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs">
        <div className="flex items-start gap-2.5 text-gray-700 dark:text-gray-300">
          <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-gray-900 dark:text-white">
              Entrega estimada: {minDays} a {maxDays} días hábiles
            </p>
            {provider.shippingPolicy && (
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                {provider.shippingPolicy}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2.5 text-gray-700 dark:text-gray-300">
          <RotateCcw className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-gray-900 dark:text-white">
              Devoluciones ({provider.returnWindowDays ?? 7} días naturales)
            </p>
            {provider.returnPolicy && (
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                {provider.returnPolicy}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium text-emerald-700 dark:text-emerald-400">
            Proveedor verificado en QuHealthy Marketplace
          </span>
        </div>

        {(provider.address || provider.city) && (
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{provider.city || provider.address}</span>
          </div>
        )}
      </div>

      {/* Contacto directo del proveedor */}
      {(provider.contactPhone || provider.contactEmail) && (
        <div className="rounded-2xl bg-gray-50 dark:bg-[#121212] border border-gray-200/70 dark:border-gray-800 p-4 space-y-2.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-700 dark:text-gray-300">
            Contacto directo del proveedor
          </p>
          <div className="flex flex-wrap gap-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}
            {provider.contactPhone && (
              <a
                href={`tel:${provider.contactPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0a0a0a] text-gray-800 dark:text-gray-200 hover:border-emerald-500 px-3 py-2 text-xs font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>{provider.contactPhone}</span>
              </a>
            )}
            {provider.contactEmail && (
              <a
                href={`mailto:${provider.contactEmail}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0a0a0a] text-gray-800 dark:text-gray-200 hover:border-emerald-500 px-3 py-2 text-xs font-semibold transition-colors truncate max-w-full"
              >
                <Mail className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{provider.contactEmail}</span>
              </a>
            )}
          </div>
        </div>
      )}

      <Link
        href={`/${locale}/store/${provider.slug}`}
        className="block w-full text-center py-2.5 px-4 rounded-xl border border-gray-900 dark:border-white text-gray-900 dark:text-white text-xs font-bold uppercase tracking-wider hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-colors"
      >
        Ver Tienda de {provider.displayName}
      </Link>
    </div>
  );
}
