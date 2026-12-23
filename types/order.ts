// types/orders.ts

export type OrderStatus = 'PENDING_PAYMENT' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface OrderItemDto {
  id?: number;
  catalogItemId: number;
  itemName?: string;
  name?: string;
  itemType: string;
  unitPrice?: number;
  quantity: number;
  isDigital: boolean;
}

export interface OrderResponseDto {
  id: number;
  providerId?: number;
  providerName?: string;
  providerSlug?: string;
  providerPhone?: string;
  providerEmail?: string;
  providerWhatsappEnabled?: boolean;
  shippingPolicy?: string;
  deliveryTimeMinDays?: number;
  deliveryTimeMaxDays?: number;
  returnPolicy?: string;
  returnWindowDays?: number;
  consumerName: string;
  consumerEmail: string;
  shippingAddress: string;
  deliveryPin?: string;
  trackingNumber: string | null;
  shippingCarrier?: string | null;
  trackingUrl?: string | null;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
  items: OrderItemDto[];
  prescriptionUrls?: string;
  pickupTime?: string | null;
  prescriptionApproved?: boolean; // 🚀 NUEVO: Agregar este campo (lo puse opcional para compatibilidad)
  rejectionReason?: string;
  packageEvidenceUrls?: string; // 🚀 NUEVA LÍNEA
}

export interface ShipOrderRequest {
  trackingNumber: string;
  shippingCarrier?: string;
  packageEvidenceUrls?: string; // 🚀 NUEVA LÍNEA
}