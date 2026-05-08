import type { OrderStatus } from "../services/orderService";

export type OrderBadgeVariant =
  | "pending"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled";

export type OrderStatusOption = {
  status: OrderStatus;
  label: string;
};

export const OWNER_ORDER_STATUS_OPTIONS: OrderStatusOption[] = [
  { status: "CONFIRMED", label: "Onayla" },
  { status: "PREPARING", label: "Hazırlanıyor" },
  { status: "READY", label: "Hazır" },
  { status: "DELIVERED", label: "Teslim edildi" },
  { status: "CANCELLED", label: "İptal" },
];

export function getOrderStatusBadge(status: OrderStatus): {
  variant: OrderBadgeVariant;
  label: string;
} {
  switch (status) {
    case "CREATED":
      return { variant: "pending", label: "Beklemede" };
    case "CONFIRMED":
      return { variant: "pending", label: "Onaylandı" };
    case "PREPARING":
      return { variant: "preparing", label: "Hazırlanıyor" };
    case "READY":
      return { variant: "ready", label: "Hazır" };
    case "DELIVERED":
      return { variant: "delivered", label: "Teslim edildi" };
    case "CANCELLED":
      return { variant: "cancelled", label: "İptal edildi" };
  }
}
