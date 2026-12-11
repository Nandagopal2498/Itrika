"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";
import { useBag } from "@/context/BagContext";
import { usePincode } from "@/context/PincodeContext";
import { formatINR } from "@/lib/format";
import {
  generateOrderId,
  loadOrders,
  OrderRecord,
  PaymentMethod,
  saveOrder,
} from "@/lib/orders";

interface GuestCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  returnFocusTo: React.RefObject<HTMLButtonElement | null>;
}

interface FormErrors {
  name?: string;
  phone?: string;
  address?: string;
  pincode?: string;
  payment?: string;
}

export function GuestCheckoutModal({
  open,
  onClose,
  returnFocusTo,
}: GuestCheckoutModalProps) {
  const { items, subtotal, discount, shippingFee, total, clearBag } = useBag();
  const { pincode: savedPincode } = usePincode();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState(savedPincode);
  const [payment, setPayment] = useState<PaymentMethod>("UPI");
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const codDisabled =
    pincode.startsWith("79") || pincode.startsWith("80");

  useEffect(() => {
    if (codDisabled && payment === "COD") {
      setPayment("UPI");
    }
  }, [codDisabled, payment]);

  useEffect(() => {
    if (!open) return;
    setConfirmedOrder(null);
    setStorageWarning(null);
    setErrors({});
    setPincode(savedPincode);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = modalRef.current;
    const focusables = container?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables?.[0];
    const last = focusables?.[focusables.length - 1];
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        returnFocusTo.current?.focus();
        return;
      }
      if (e.key === "Tab" && first && last) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, returnFocusTo, savedPincode]);

  if (!open) return null;

  const handleClose = () => {
    onClose();
    returnFocusTo.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!/^[6-9][0-9]{9}$/.test(phone.trim())) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number starting with 6–9.";
    }
    if (address.trim().length < 8) {
      nextErrors.address = "Please enter your complete delivery address.";
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      nextErrors.pincode = "Enter a valid 6-digit Indian pincode.";
    }
    if (codDisabled && payment === "COD") {
      nextErrors.payment = "Cash on Delivery is unavailable for pincodes starting with 79 or 80.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const existing = loadOrders();
    const order: OrderRecord = {
      id: generateOrderId(existing),
      items: [...items],
      subtotal,
      discount,
      shipping: shippingFee,
      total,
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        pincode: pincode.trim(),
      },
      payment,
      status: "Placed",
      createdAt: new Date().toISOString(),
    };

    const savedOk = saveOrder(order);
    if (!savedOk) {
      setStorageWarning("Order placed, though browser storage is full so history may not persist.");
    }

    clearBag();
    setConfirmedOrder(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-checkout-title"
    >
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div
        ref={modalRef}
        className="relative flex h-full w-full flex-col overflow-y-auto bg-ivory p-5 shadow-2xl md:h-auto md:max-h-[90vh] md:max-w-lg md:rounded-3xl md:border md:border-border md:p-7"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2
              id="guest-checkout-title"
              className="font-serif text-2xl font-semibold text-ink"
            >
              {confirmedOrder ? "Order Confirmed" : "Guest Checkout"}
            </h2>
            <p className="text-xs text-muted">
              No account needed · Cash on Delivery, UPI &amp; Cards
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-blush/60"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="my-auto py-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage/15 text-sage">
              <CheckCircle2 className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-serif text-2xl font-semibold text-ink">
              Thank you, {confirmedOrder.customer.name}!
            </h3>
            <p className="mt-2 text-sm text-muted">
              Your order <strong className="text-ink">{confirmedOrder.id}</strong> for{" "}
              <strong className="text-ink">{formatINR(confirmedOrder.total)}</strong> has been placed.
            </p>
            {storageWarning && (
              <p className="mt-2 text-xs text-error">{storageWarning}</p>
            )}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/track"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Track order
              </Link>
              <Link
                href="/shop"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-ink hover:bg-blush/30"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="checkout-name" className="block text-xs font-semibold text-ink">
                Full Name
              </label>
              <input
                id="checkout-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "checkout-name-err" : undefined}
                placeholder="e.g. Meera Sharma"
                className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
              />
              {errors.name && (
                <p id="checkout-name-err" role="alert" className="mt-1 text-xs text-error">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone + Pincode */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-semibold text-ink">
                  Mobile Number (10 digits)
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "checkout-phone-err" : undefined}
                  placeholder="9820000000"
                  className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
                />
                {errors.phone && (
                  <p id="checkout-phone-err" role="alert" className="mt-1 text-xs text-error">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-pincode" className="block text-xs font-semibold text-ink">
                  Pincode (6 digits)
                </label>
                <input
                  id="checkout-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                    if (errors.pincode) setErrors((prev) => ({ ...prev, pincode: undefined }));
                  }}
                  aria-invalid={Boolean(errors.pincode)}
                  aria-describedby={errors.pincode ? "checkout-pincode-err" : undefined}
                  placeholder="560001"
                  className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
                />
                {errors.pincode && (
                  <p id="checkout-pincode-err" role="alert" className="mt-1 text-xs text-error">
                    {errors.pincode}
                  </p>
                )}
              </div>
            </div>

            {/* Address */}
            <div>
              <label htmlFor="checkout-address" className="block text-xs font-semibold text-ink">
                Delivery Address
              </label>
              <textarea
                id="checkout-address"
                rows={2}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                }}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "checkout-address-err" : undefined}
                placeholder="House/Flat no., Street, Landmark, City"
                className="mt-1.5 w-full rounded-2xl border border-border bg-card px-4 py-2.5 text-sm text-ink placeholder:text-muted"
              />
              {errors.address && (
                <p id="checkout-address-err" role="alert" className="mt-1 text-xs text-error">
                  {errors.address}
                </p>
              )}
            </div>

            {/* Payment method — no card fields */}
            <div>
              <div className="text-xs font-semibold text-ink">Payment Method</div>
              <div role="radiogroup" aria-label="Payment method" className="mt-2 grid grid-cols-3 gap-2">
                {(["UPI", "Card", "COD"] as PaymentMethod[]).map((method) => {
                  const isDisabled = method === "COD" && codDisabled;
                  const selected = payment === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={isDisabled}
                      onClick={() => setPayment(method)}
                      className={`h-11 rounded-full border text-xs font-medium transition-colors ${
                        isDisabled
                          ? "cursor-not-allowed border-border bg-ivory text-muted opacity-50"
                          : selected
                            ? "border-primary bg-blush/85 font-semibold text-primary"
                            : "border-border bg-card text-ink hover:border-primary/40"
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
              {codDisabled && (
                <p className="mt-1.5 text-xs text-muted">
                  COD is unavailable for pincodes starting with 79 or 80. Please choose UPI or Card.
                </p>
              )}
              {errors.payment && (
                <p role="alert" className="mt-1 text-xs text-error">
                  {errors.payment}
                </p>
              )}
            </div>

            {/* Total & Submit */}
            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between text-sm font-semibold text-ink">
                <span>Total payable</span>
                <span>{formatINR(total)}</span>
              </div>
              <button
                type="submit"
                className="mt-3 h-12 w-full rounded-full bg-primary text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                Place Guest Order
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
