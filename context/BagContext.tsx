"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  BAG_STORAGE_KEY,
  COUPON_CODE_ITRIKA10,
  COUPON_DISCOUNT_RATE,
  COUPON_STORAGE_KEY,
  FREE_SHIPPING_THRESHOLD,
  MAX_ITEM_QTY,
  STANDARD_SHIPPING_FEE,
} from "@/lib/constants";

export interface BagItem {
  slug: string;
  name: string;
  price: number;
  size: string;
  qty: number;
  image: string;
  giftWrap?: boolean;
  giftNote?: string;
}

interface BagContextValue {
  items: BagItem[];
  totalCount: number;
  subtotal: number;
  coupon: string | null;
  discount: number;
  shippingFee: number;
  total: number;
  mounted: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<BagItem, "qty">, openBagDrawer?: boolean) => void;
  updateQty: (slug: string, size: string, delta: number) => void;
  removeItem: (slug: string, size: string) => void;
  clearBag: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  showToast: (message: string) => void;
  toastMessage: string | null;
}

const BagContext = createContext<BagContextValue | undefined>(undefined);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [coupon, setCoupon] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastRemoved, setLastRemoved] = useState<BagItem | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
      const savedCoupon = window.localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon && savedCoupon.toUpperCase() === COUPON_CODE_ITRIKA10) {
        setCoupon(COUPON_CODE_ITRIKA10);
      }
    } catch {
      // Ignore malformed localStorage
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
      if (items.length === 0 && coupon !== null) {
        setCoupon(null);
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [items, coupon, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      if (coupon) {
        window.localStorage.setItem(COUPON_STORAGE_KEY, coupon);
      } else {
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [coupon, mounted]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const showToast = useCallback((message: string) => setToastMessage(message), []);

  const addItem = useCallback(
    (newItem: Omit<BagItem, "qty">, shouldOpenDrawer = true) => {
      setItems((prev) => {
        const idx = prev.findIndex(
          (item) => item.slug === newItem.slug && item.size === newItem.size
        );
        if (idx > -1) {
          return prev.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  qty: Math.min(MAX_ITEM_QTY, item.qty + 1),
                  giftWrap: newItem.giftWrap ?? item.giftWrap,
                  giftNote: newItem.giftNote ?? item.giftNote,
                }
              : item
          );
        }
        return [...prev, { ...newItem, qty: 1 }];
      });
      setToastMessage(`Added ${newItem.name} to bag`);
      if (shouldOpenDrawer) {
        setDrawerOpen(true);
      }
    },
    []
  );

  const updateQty = useCallback((slug: string, size: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.slug !== slug || item.size !== size) return item;
          const nextQty = Math.min(MAX_ITEM_QTY, item.qty + delta);
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeItem = useCallback((slug: string, size: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.slug === slug && item.size === size);
      if (target) {
        setLastRemoved(target);
        setToastMessage(`Removed ${target.name}`);
      }
      return prev.filter((item) => !(item.slug === slug && item.size === size));
    });
  }, []);

  const handleUndoRemove = useCallback(() => {
    if (!lastRemoved) return;
    setItems((prev) => [...prev, lastRemoved]);
    setLastRemoved(null);
    setToastMessage(null);
  }, [lastRemoved]);

  const clearBag = useCallback(() => {
    setItems([]);
    setCoupon(null);
    try {
      window.localStorage.removeItem(BAG_STORAGE_KEY);
      window.localStorage.removeItem(COUPON_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const applyCoupon = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === COUPON_CODE_ITRIKA10) {
      setCoupon(COUPON_CODE_ITRIKA10);
      return { ok: true, message: "Coupon applied" };
    }
    return { ok: false, message: "Invalid coupon code" };
  }, []);

  const removeCoupon = useCallback(() => {
    setCoupon(null);
  }, []);

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount =
    coupon === COUPON_CODE_ITRIKA10
      ? Math.round(subtotal * COUPON_DISCOUNT_RATE)
      : 0;
  // Shipping is calculated on subtotal BEFORE coupon
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shippingFee);

  return (
    <BagContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        coupon,
        discount,
        shippingFee,
        total,
        mounted,
        drawerOpen,
        openDrawer,
        closeDrawer,
        addItem,
        updateQty,
        removeItem,
        clearBag,
        applyCoupon,
        removeCoupon,
        showToast,
        toastMessage,
      }}
    >
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 md:bottom-6"
      >
        {toastMessage && (
          <div className="flex items-center gap-3 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-ivory shadow-lg">
            <span>{toastMessage}</span>
            {lastRemoved && toastMessage.startsWith("Removed ") && (
              <button
                type="button"
                onClick={handleUndoRemove}
                className="font-semibold text-blush underline underline-offset-2"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </BagContext.Provider>
  );
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error("useBag must be used within a BagProvider");
  }
  return ctx;
}
