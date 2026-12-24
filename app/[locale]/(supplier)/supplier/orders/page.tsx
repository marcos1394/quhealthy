"use client";

/* eslint-disable react-doctor/button-has-type */
/* eslint-disable react-doctor/no-giant-component */

import React, { useEffect, useState } from "react";
import {
  ShoppingBag,
  Search,
  Filter,
  Truck,
  Calendar,
  X,
  Package,
  MapPin,
  Printer,
  ExternalLink,
  Store,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import { QhSpinner } from "@/components/ui/QhSpinner";
import { supplierService } from "@/services/supplier.service";
import { useProviderOrders } from "@/hooks/useProviderOrders";
import { OrderResponseDto } from "@/types/order";
import {
  SupplierPurchaseOrder,
  PurchaseOrderStatus,
  UpdatePurchaseOrderStatusPayload,
} from "@/types/supplier";

const MARKETPLACE_CARRIERS = [
  { value: "DHL", label: "DHL Express" },
  { value: "FEDEX", label: "FedEx" },
  { value: "ESTAFETA", label: "Estafeta" },
  { value: "PAQUETEXPRESS", label: "Paquetexpress" },
  { value: "REDPACK", label: "Redpack" },
  { value: "UBER_FLASH", label: "Uber Flash (Local)" },
  { value: "IN_HOUSE", label: "Flota Interna" },
  { value: "OTHER", label: "Otra Paquetería / Envío Directo" },
];

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  COMPLETED: "Pagado",
  SETTLED: "Pagado",
  PARTIALLY_PAID: "Pago parcial",
  REFUNDED: "Reembolsado",
  PARTIALLY_REFUNDED: "Reembolso parcial",
  FAILED: "Pago fallido",
  PENDING: "Pendiente",
};

const CARRIER_LABELS: Record<string, string> = {
  DHL: "DHL Express",
  FEDEX: "FedEx",
  ESTAFETA: "Estafeta",
  PAQUETEXPRESS: "Paquetexpress",
  REDPACK: "Redpack",
  UBER_FLASH: "Uber Flash (Local)",
  IN_HOUSE: "Flota Interna",
  OTHER: "Otra Paquetería",
};

const LOCAL_PIN_CARRIERS = new Set(["IN_HOUSE", "UBER_FLASH"]);

function isLocalPinCarrier(carrier?: string | null): boolean {
  if (!carrier) return false;
  return LOCAL_PIN_CARRIERS.has(carrier.toUpperCase());
}

function formatPaymentStatus(raw?: string | null): string {
  if (!raw) return "Pagado";
  return PAYMENT_STATUS_LABELS[raw.toUpperCase()] ?? raw;
}

function formatCarrierLabel(raw?: string | null): string {
  if (!raw) return "Envío directo";
  return CARRIER_LABELS[raw.toUpperCase()] ?? raw;
}

function formatShippingAddress(raw?: string | null): string {
  if (!raw) return "Sin dirección registrada";
  if (raw === "PICKUP") return "Recolección en sucursal";
  try {
    const parsed = JSON.parse(raw);
    return [parsed.street, parsed.colony, parsed.city, parsed.state, parsed.zip]
      .filter(Boolean)
      .join(", ");
  } catch {
    return raw;
  }
}

export default function SupplierOrdersPage() {
  const [activeTab, setActiveTab] = useState<"marketplace" | "b2b">("marketplace");
  const [orders, setOrders] = useState<SupplierPurchaseOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Marketplace Online Orders (Stripe Checkout)
  const {
    orders: marketplaceOrders,
    isLoading: isLoadingMarketplace,
    isSubmitting: isSubmittingMarketplace,
    fetchOrders: fetchMarketplaceOrders,
    shipOrder,
    markAsDelivered,
    deliverWithPin,
    downloadSlip,
  } = useProviderOrders();

  const [shipModalOrder, setShipModalOrder] = useState<OrderResponseDto | null>(null);
  const [shipCarrier, setShipCarrier] = useState("ESTAFETA");
  const [shipTracking, setShipTracking] = useState("");

  const [pinModalOrder, setPinModalOrder] = useState<OrderResponseDto | null>(null);
  const [deliveryPinInput, setDeliveryPinInput] = useState("");
  const [deliverConfirmOrder, setDeliverConfirmOrder] = useState<OrderResponseDto | null>(null);
  const [isConfirmingCourierDelivery, setIsConfirmingCourierDelivery] = useState(false);

  // Modal Actualizar Estatus & Tracking (B2B)
  const [modalOpen, setModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<SupplierPurchaseOrder | null>(null);
  const [newStatus, setNewStatus] = useState<PurchaseOrderStatus>("CONFIRMED");
  const [carrierName, setCarrierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadOrders();
    fetchMarketplaceOrders("Error al cargar pedidos del Marketplace.");
  }, [fetchMarketplaceOrders]);

  const handleOpenShipModal = (order: OrderResponseDto) => {
    setShipModalOrder(order);
    setShipCarrier(order.shippingCarrier || "ESTAFETA");
    setShipTracking(order.trackingNumber || "");
  };

  const handleConfirmShip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipModalOrder) return;
    if (!shipTracking.trim()) {
      toast.error("Ingresa el número de guía de rastreo.");
      return;
    }
    const ok = await shipOrder(
      shipModalOrder.id,
      shipTracking.trim(),
      `¡Guía registrada! Se envió correo con rastreo y PIN al comprador de la orden #${shipModalOrder.id}.`,
      "No se pudo registrar el envío. Verifica los datos e intenta de nuevo.",
      shipCarrier
    );
    if (ok) {
      setShipModalOrder(null);
      setShipTracking("");
    }
  };

  const handleConfirmPinDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModalOrder || !deliveryPinInput.trim()) return;
    const ok = await deliverWithPin(
      pinModalOrder.id,
      deliveryPinInput.trim(),
      `Entrega de orden #${pinModalOrder.id} confirmada. Se notificó al comprador para dejar su reseña.`,
      "PIN incorrecto o no se pudo confirmar la entrega."
    );
    if (ok) {
      setPinModalOrder(null);
      setDeliveryPinInput("");
    }
  };

  const handleConfirmCourierDelivery = async () => {
    if (!deliverConfirmOrder) return;
    try {
      setIsConfirmingCourierDelivery(true);
      await markAsDelivered(
        deliverConfirmOrder.id,
        `Orden #${deliverConfirmOrder.id} marcada como entregada. Se envió correo al comprador para confirmar y dejar reseña.`,
        "No se pudo marcar la orden como entregada."
      );
      setDeliverConfirmOrder(null);
    } finally {
      setIsConfirmingCourierDelivery(false);
    }
  };

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const data = await supplierService.getPurchaseOrders();
      setOrders(data);
    } catch {
      toast.error("Error al cargar las órdenes de compra.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenStatusModal = (order: SupplierPurchaseOrder) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setCarrierName(order.carrierName || "Flotilla Propia (Cadena de Frío)");
    setTrackingNumber(order.trackingNumber || "");
    setEstimatedDelivery(order.estimatedDeliveryDate || "");
    setNotes(order.notes || "");
    setModalOpen(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      setIsUpdating(true);
      const payload: UpdatePurchaseOrderStatusPayload = {
        status: newStatus,
        carrierName: carrierName.trim() || undefined,
        trackingNumber: trackingNumber.trim() || undefined,
        estimatedDeliveryDate: estimatedDelivery || undefined,
        notes: notes.trim() || undefined,
      };

      await supplierService.updatePurchaseOrderStatus(selectedOrder.id, payload);
      toast.success(`Orden ${selectedOrder.poNumber} actualizada a estado: ${newStatus}`);
      setModalOpen(false);
      loadOrders();
    } catch {
      toast.error("Error al actualizar la orden.");
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      o.poNumber.toLowerCase().includes(term) ||
      (o.buyerOrganizationName && o.buyerOrganizationName.toLowerCase().includes(term)) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(term));
    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paidMarketplaceOrders = marketplaceOrders.filter(
    (o) => (o.orderStatus || "").toUpperCase() !== "PENDING_PAYMENT"
  );

  const filteredMarketplaceOrders = paidMarketplaceOrders.filter((o) => {
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      String(o.id).includes(term) ||
      (o.consumerName && o.consumerName.toLowerCase().includes(term)) ||
      (o.consumerEmail && o.consumerEmail.toLowerCase().includes(term)) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(term)) ||
      (o.items && o.items.some((i) => (i.name || i.itemName || "").toLowerCase().includes(term)));
    const matchesStatus =
      statusFilter === "ALL" || (o.orderStatus || "").toUpperCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div
      style={{ colorScheme: "light" }}
      className="min-h-screen bg-slate-50/70 text-slate-900 p-4 sm:p-6 lg:p-8 font-sans"
    >
      {/* 🚀 Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Ventas & Despacho
            </span>
            <span className="text-xs text-slate-400">
              {paidMarketplaceOrders.length} Ventas Marketplace · {orders.length} Órdenes B2B
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">Pedidos y Guías de Envío</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Registra el número de guía de tus ventas online para notificar automáticamente al comprador con rastreo y PIN de entrega.
          </p>
        </div>

        {/* Selector de Pestañas */}
        <div className="inline-flex bg-slate-100 p-1 rounded-2xl border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab("marketplace");
              setStatusFilter("ALL");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "marketplace"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Ventas Marketplace ({paidMarketplaceOrders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("b2b");
              setStatusFilter("ALL");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "b2b"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Órdenes B2B ({orders.length})</span>
          </button>
        </div>
      </div>

      {/* 🔍 Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs mb-6">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              activeTab === "marketplace"
                ? "Buscar por # de orden, comprador, producto o número de guía..."
                : "Buscar por PO, comprador o número de guía..."
            }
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
            {activeTab === "marketplace" ? (
              <>
                <option value="ALL">Todos los Estados</option>
                <option value="PROCESSING">Listo para enviar</option>
                <option value="SHIPPED">Enviado</option>
                <option value="DELIVERED">Entregado</option>
                <option value="CANCELLED">Cancelado</option>
              </>
            ) : (
              <>
                <option value="ALL">Todos los Estados</option>
                <option value="ISSUED">Emitida</option>
                <option value="CONFIRMED">Confirmada</option>
                <option value="IN_PREPARATION">En Preparación</option>
                <option value="DISPATCHED">Despachada / En Ruta</option>
                <option value="DELIVERED">Entregada</option>
                <option value="CANCELLED">Cancelada</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* 🛒 TAB 1: VENTAS MARKETPLACE ONLINE */}
      {activeTab === "marketplace" ? (
        isLoadingMarketplace ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 flex flex-col items-center">
            <QhSpinner size="lg" className="text-emerald-600" />
            <p className="text-xs font-bold text-slate-500 mt-4 animate-pulse">
              Cargando ventas del Marketplace...
            </p>
          </div>
        ) : filteredMarketplaceOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-bold text-slate-700">No hay pedidos del Marketplace en este filtro</p>
            <p className="text-xs text-slate-400 mt-1">
              Aquí aparecerán tus compras pagadas desde QuHealthy Marketplace listas para registrar guía de envío.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMarketplaceOrders.map((order) => {
              const statusUpper = (order.orderStatus || "").toUpperCase();
              const canShip = statusUpper === "PROCESSING";
              const isShipped = statusUpper === "SHIPPED";
              const isDelivered = statusUpper === "DELIVERED";

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-black text-sm text-slate-900">
                            Orden #{order.id}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              isDelivered
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : isShipped
                                ? "bg-sky-50 text-sky-700 border-sky-200"
                                : canShip
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {canShip
                              ? "LISTO PARA ENVIAR"
                              : isShipped
                              ? "ENVIADO"
                              : isDelivered
                              ? "ENTREGADO"
                              : statusUpper === "CANCELLED"
                              ? "CANCELADO"
                              : "EN PROCESO"}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                            {formatPaymentStatus(order.paymentStatus)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          Comprador: <b>{order.consumerName || "Cliente QuHealthy"}</b>
                          {order.consumerEmail ? ` · ${order.consumerEmail}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-base font-black text-emerald-700 font-mono block">
                        ${Number(order.totalAmount || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })} {order.currency || "MXN"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {order.createdAt ? new Date(order.createdAt).toLocaleString("es-MX") : ""}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1.5 border border-slate-100">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                        Productos ({order.items?.length || 0})
                      </span>
                      <div className="divide-y divide-slate-200/60">
                        {order.items?.map((it, idx) => (
                          <div key={it.id ?? `${it.catalogItemId}-${idx}`} className="py-1.5 flex justify-between items-center gap-2">
                            <div>
                              <span className="font-bold text-slate-800 block">{it.name || it.itemName}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                Cant: {it.quantity} u.
                              </span>
                            </div>
                            <span className="font-mono font-extrabold text-slate-900 shrink-0">
                              ${Number((it.unitPrice || 0) * (it.quantity || 1)).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                        Dirección de Envío & Rastreo
                      </span>
                      <div className="flex items-start gap-2 text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{formatShippingAddress(order.shippingAddress)}</span>
                      </div>
                      {order.trackingNumber && (
                        <div className="pt-1.5 border-t border-slate-200/70 space-y-1">
                          <div className="flex items-center gap-2 text-slate-700">
                            <Truck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                            <span>
                              Paquetería: <b>{formatCarrierLabel(order.shippingCarrier)}</b>
                            </span>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-slate-700">
                            <span className="text-[10px] text-slate-400">Guía:</span>
                            <b className="text-sky-700">{order.trackingNumber}</b>
                            {order.trackingUrl && (
                              <a
                                href={order.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-sans font-bold text-emerald-600 hover:underline ml-1"
                              >
                                Rastrear <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        downloadSlip(
                          order.id,
                          `Hoja de empaque de orden #${order.id} descargada.`,
                          "No se pudo descargar la hoja de empaque."
                        )
                      }
                      className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Hoja de Empaque PDF</span>
                    </button>

                    {canShip && (
                      <button
                        type="button"
                        onClick={() => handleOpenShipModal(order)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Registrar Guía y Marcar Enviado</span>
                      </button>
                    )}

                    {isShipped && (
                      isLocalPinCarrier(order.shippingCarrier) ? (
                        <button
                          type="button"
                          onClick={() => {
                            setPinModalOrder(order);
                            setDeliveryPinInput("");
                          }}
                          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Confirmar Entrega con PIN</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setDeliverConfirmOrder(order)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Marcar como Entregado</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPinModalOrder(order);
                              setDeliveryPinInput("");
                            }}
                            className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Con PIN</span>
                          </button>
                        </>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* 📦 TAB 2: ÓRDENES B2B (PURCHASE ORDERS) */
        isLoading ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 flex flex-col items-center">
          <QhSpinner size="lg" className="text-indigo-600" />
          <p className="text-xs font-bold text-slate-500 mt-4 animate-pulse">Cargando órdenes de compra...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-bold text-slate-700">No hay órdenes de compra registradas</p>
          <p className="text-xs text-slate-400 mt-1">Las órdenes se generarán cuando un cliente acepte una cotización o haga una compra B2B.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm text-slate-900">{order.poNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          order.status === "DELIVERED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : order.status === "DISPATCHED"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : order.status === "IN_PREPARATION"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Cliente: <b>{order.buyerOrganizationName}</b> • Términos: {order.paymentTerms || "Inmediato"}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-base font-black text-slate-900 font-mono block">
                    ${order.total?.toLocaleString()} {order.currency}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Fecha: {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}
                  </span>
                </div>
              </div>

              {/* Detalle de Partidas & Tracking */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-2xl space-y-1.5 border border-slate-100">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                    Partidas de la Orden ({order.items?.length || 0})
                  </span>
                  <div className="divide-y divide-slate-200/60">
                    {order.items?.map((it) => (
                      <div key={it.id} className="py-1.5 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-800 block">{it.productName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">Cant: {it.quantity} u.</span>
                        </div>
                        <span className="font-mono font-extrabold text-slate-900">
                          ${it.totalPrice?.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl space-y-2 border border-slate-100">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                    Información Logística & Entrega
                  </span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Truck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Paquetería: <b>{order.carrierName || "Pendiente de asignación"}</b></span>
                    </div>
                    {order.trackingNumber && (
                      <div className="flex items-center gap-2 font-mono text-slate-600">
                        <span className="text-[10px] text-slate-400">Guía:</span>
                        <b className="text-indigo-700">{order.trackingNumber}</b>
                      </div>
                    )}
                    {order.estimatedDeliveryDate && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Entrega Estimada: <b>{order.estimatedDeliveryDate}</b></span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Botón de Gestión */}
              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  onClick={() => handleOpenStatusModal(order)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                >
                  <Truck className="w-3.5 h-3.5" />
                  Actualizar Despacho & Guía
                </button>
              </div>
            </div>
          ))}
        </div>
      )
      )}

      {/* 🚚 MODAL: REGISTRAR GUÍA MARKETPLACE */}
      {shipModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-emerald-600 tracking-wider">
                  Envío Marketplace QuHealthy
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  Registrar Guía · Orden #{shipModalOrder.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShipModalOrder(null)}
                className="p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmShip} className="space-y-3.5">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Paquetería *</label>
                <select
                  value={shipCarrier}
                  onChange={(e) => setShipCarrier(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                >
                  {MARKETPLACE_CARRIERS.map((c) => (
                    <option key={c.value} value={c.value} className="bg-white text-slate-900">
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Número de Guía / Rastreo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 1234567890"
                  value={shipTracking}
                  onChange={(e) => setShipTracking(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder:text-slate-400 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              <p className="text-[11px] text-slate-500 bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-3 leading-relaxed">
                Al confirmar, QuHealthy notificará automáticamente a{" "}
                <b>{shipModalOrder.consumerName || "la compradora"}</b> con la paquetería, el enlace de rastreo, su PIN de entrega y tus datos directos de contacto.
              </p>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShipModalOrder(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingMarketplace}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingMarketplace ? "Enviando..." : "Confirmar Envío"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ✅ MODAL: CONFIRMAR ENTREGA POR PAQUETERÍA */}
      {deliverConfirmOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div
            style={{ colorScheme: "light" }}
            className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-emerald-600 tracking-wider">
                  Entrega por Paquetería Externa
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  Marcar Entregada · Orden #{deliverConfirmOrder.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeliverConfirmOrder(null)}
                className="p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-slate-600 leading-relaxed">
              <p>
                Confirma que la paquetería{" "}
                <b className="text-slate-900">{formatCarrierLabel(deliverConfirmOrder.shippingCarrier)}</b>{" "}
                ya marcó como entregado el paquete de{" "}
                <b className="text-slate-900">{deliverConfirmOrder.consumerName || "el comprador"}</b>
                {deliverConfirmOrder.trackingNumber ? ` (Guía: ${deliverConfirmOrder.trackingNumber})` : ""}.
              </p>
              <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                Al confirmar, QuHealthy enviará de inmediato un correo al comprador informando la entrega con botón para confirmar recepción y dejar su reseña verificada (además de un recordatorio automático en 48 h).
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeliverConfirmOrder(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmCourierDelivery}
                disabled={isConfirmingCourierDelivery}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isConfirmingCourierDelivery ? "Confirmando..." : "Confirmar Entrega y Notificar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔐 MODAL: CONFIRMAR ENTREGA CON PIN */}
      {pinModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Confirmar Entrega · Orden #{pinModalOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setPinModalOrder(null)}
                className="p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmPinDelivery} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">PIN de entrega (6 dígitos)</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={deliveryPinInput}
                  onChange={(e) => setDeliveryPinInput(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder:text-slate-400 font-mono text-center text-lg tracking-widest focus:bg-white"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPinModalOrder(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingMarketplace}
                  className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-5 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingMarketplace ? "Validando..." : "Confirmar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🚀 MODAL: ACTUALIZAR ESTATUS & TRACKING */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-indigo-600 tracking-wider">
                  Fulfillment Logístico
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  Actualizar Orden {selectedOrder.poNumber}
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Estado de la Orden *</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as PurchaseOrderStatus)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-medium focus:bg-white"
                >
                  <option value="CONFIRMED" className="bg-white text-slate-900">Confirmada</option>
                  <option value="IN_PREPARATION" className="bg-white text-slate-900">En Preparación / Picking</option>
                  <option value="DISPATCHED" className="bg-white text-slate-900">Despachada / En Ruta</option>
                  <option value="DELIVERED" className="bg-white text-slate-900">Entregada</option>
                  <option value="CANCELLED" className="bg-white text-slate-900">Cancelada</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Empresa de Transporte / Paquetería</label>
                <input
                  type="text"
                  placeholder="Ej. Paquetexpress, DHL Express, Estafeta o Flotilla Propia"
                  value={carrierName}
                  onChange={(e) => setCarrierName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Número de Guía / Tracking</label>
                <input
                  type="text"
                  placeholder="Ej. TRACK-8921-MX"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder:text-slate-400 font-mono focus:bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Fecha Estimada de Entrega</label>
                <input
                  type="date"
                  value={estimatedDelivery}
                  onChange={(e) => setEstimatedDelivery(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl transition-all shadow-sm"
                >
                  {isUpdating ? "Actualizando..." : "Guardar Cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
