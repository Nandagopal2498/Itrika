import { BagItem } from "@/context/BagContext";
import { MAX_SAVED_ORDERS, ORDERS_STORAGE_KEY } from "@/lib/constants";

export type PaymentMethod =
  | "UPI"
  | "Cards"
  | "Net Banking"
  | "Wallets"
  | "Cash on Delivery"
  | "Card"
  | "COD";

export type TimelineStatus =
  | "Order Placed"
  | "Hand-Packed"
  | "Shipped"
  | "Delivered";

export interface OrderRecord {
  id: string;
  items: BagItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  email?: string;
  city?: string;
  state?: string;
  paymentMethod?: string;
  estimatedDelivery?: string;
  customer: {
    name: string;
    email?: string;
    phone: string;
    address: string;
    pincode: string;
    city?: string;
    state?: string;
  };
  payment: PaymentMethod;
  status: "Placed";
  createdAt: string;
}

export function loadOrders(): OrderRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function findOrderById(id: string): OrderRecord | null {
  const cleaned = id.trim().toLowerCase();
  if (!cleaned) return null;
  const orders = loadOrders();
  return orders.find((o) => o.id.toLowerCase() === cleaned) ?? null;
}

export function generateOrderId(existing: OrderRecord[]): string {
  const year = new Date().getFullYear();
  const existingIds = new Set(existing.map((o) => o.id.toUpperCase()));
  for (let i = 0; i < 40; i += 1) {
    const digits = Math.floor(1000 + Math.random() * 9000);
    const candidate = `ITR-${year}-${digits}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `ITR-${year}-${String(Date.now()).slice(-4)}`;
}

export function saveOrder(order: OrderRecord): boolean {
  if (typeof window === "undefined") return false;
  try {
    const existing = loadOrders();
    const updated = [order, ...existing].slice(0, MAX_SAVED_ORDERS);
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
}

export interface TimelineState {
  currentStatus: TimelineStatus;
  completedStepIndex: number; // 0..3
  inProgressStepIndex: number | null;
}

export function getOrderTimelineState(createdAt: string): TimelineState {
  const createdMs = new Date(createdAt).getTime();
  if (!Number.isFinite(createdMs)) {
    return {
      currentStatus: "Order Placed",
      completedStepIndex: 0,
      inProgressStepIndex: 1,
    };
  }
  const ageHours = (Date.now() - createdMs) / (1000 * 60 * 60);
  if (ageHours < 1) {
    return {
      currentStatus: "Order Placed",
      completedStepIndex: 0,
      inProgressStepIndex: 1,
    };
  }
  if (ageHours < 24) {
    return {
      currentStatus: "Hand-Packed",
      completedStepIndex: 1,
      inProgressStepIndex: 2,
    };
  }
  if (ageHours < 72) {
    return {
      currentStatus: "Shipped",
      completedStepIndex: 2,
      inProgressStepIndex: 2,
    };
  }
  return {
    currentStatus: "Delivered",
    completedStepIndex: 3,
    inProgressStepIndex: null,
  };
}
