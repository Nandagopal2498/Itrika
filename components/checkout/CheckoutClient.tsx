"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, Loader2, Lock } from "lucide-react";
import { useBag } from "@/context/BagContext";
import { isValidPincode, usePincode } from "@/context/PincodeContext";
import {
  BRAND_NAME,
  CHECKOUT_DRAFT_KEY,
  DEMO_COD_OTP,
} from "@/lib/constants";
import { formatINR } from "@/lib/format";
import {
  getEstimatedDeliveryDate,
  isCodBlockedPincode,
  lookupPincode,
} from "@/lib/pincode";
import {
  generateOrderId,
  loadOrders,
  OrderRecord,
  PaymentMethod,
  saveOrder,
} from "@/lib/orders";
import { ImageWithFallback } from "@/components/ImageWithFallback";

const PAYMENT_TABS: Exclude<PaymentMethod, "Card" | "COD">[] = [
  "UPI",
  "Cards",
  "Net Banking",
  "Wallets",
  "Cash on Delivery",
];

const BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
];

const WALLETS = ["Paytm", "PhonePe Wallet", "Amazon Pay", "Mobikwik"];

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  otp?: string;
  pincode?: string;
  city?: string;
  state?: string;
  address?: string;
  upi?: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  cardName?: string;
  bank?: string;
  wallet?: string;
}

export function CheckoutClient({
  embeddedMobile = false,
  onOrderSuccess,
}: {
  embeddedMobile?: boolean;
  onOrderSuccess?: (order: OrderRecord) => void;
} = {}) {
  const router = useRouter();
  const {
    items,
    totalCount,
    subtotal,
    coupon,
    discount,
    shippingFee,
    total,
    mounted: bagMounted,
    clearBag,
  } = useBag();
  const { pincode: savedPincode, mounted: pinMounted, setPincode: saveSharedPincode } = usePincode();

  const placingOrderRef = useRef(false);

  // Non-sensitive contact & address fields (persisted in sessionStorage)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [address, setAddress] = useState("");
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Payment & OTP state (NEVER persisted to localStorage or sessionStorage)
  const [paymentMethod, setPaymentMethod] =
    useState<Exclude<PaymentMethod, "Card" | "COD">>("UPI");
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [selectedWallet, setSelectedWallet] = useState(WALLETS[0]);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [mobileBagOpen, setMobileBagOpen] = useState(false);

  const fieldRefs: Record<keyof FieldErrors, React.RefObject<HTMLInputElement | HTMLSelectElement | null>> = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    phone: useRef<HTMLInputElement>(null),
    otp: useRef<HTMLInputElement>(null),
    pincode: useRef<HTMLInputElement>(null),
    city: useRef<HTMLInputElement>(null),
    state: useRef<HTMLInputElement>(null),
    address: useRef<HTMLInputElement>(null),
    upi: useRef<HTMLInputElement>(null),
    cardNumber: useRef<HTMLInputElement>(null),
    cardExpiry: useRef<HTMLInputElement>(null),
    cardCvv: useRef<HTMLInputElement>(null),
    cardName: useRef<HTMLInputElement>(null),
    bank: useRef<HTMLSelectElement>(null),
    wallet: useRef<HTMLSelectElement>(null),
  };

  // Redirect empty cart to /bag unless placing an order
  useEffect(() => {
    if (bagMounted && items.length === 0 && !placingOrderRef.current) {
      router.replace("/bag");
    }
  }, [bagMounted, items.length, router]);

  // Restore non-sensitive draft from sessionStorage + prefill pincode
  useEffect(() => {
    if (!pinMounted || draftLoaded) return;
    try {
      const raw = window.sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Partial<{
          name: string;
          email: string;
          phone: string;
          pincode: string;
          city: string;
          stateName: string;
          address: string;
        }>;
        if (draft.name) setName(draft.name);
        if (draft.email) setEmail(draft.email);
        if (draft.phone) setPhone(draft.phone);
        if (draft.address) setAddress(draft.address);
        const pin = draft.pincode || savedPincode;
        setPincode(pin);
        const loc = lookupPincode(pin);
        if (loc) {
          setCity(loc.city);
          setStateName(loc.state);
        } else {
          if (draft.city) setCity(draft.city);
          if (draft.stateName) setStateName(draft.stateName);
        }
      } else {
        setPincode(savedPincode);
        const loc = lookupPincode(savedPincode);
        if (loc) {
          setCity(loc.city);
          setStateName(loc.state);
        }
      }
    } catch {
      setPincode(savedPincode);
    }
    setDraftLoaded(true);
  }, [draftLoaded, pinMounted, savedPincode]);

  // Save non-sensitive draft values in sessionStorage
  useEffect(() => {
    if (!draftLoaded) return;
    try {
      window.sessionStorage.setItem(
        CHECKOUT_DRAFT_KEY,
        JSON.stringify({ name, email, phone, pincode, city, stateName, address })
      );
    } catch {
      // Ignore storage errors
    }
  }, [address, city, draftLoaded, email, name, phone, pincode, stateName]);

  const codBlocked = isCodBlockedPincode(pincode);

  useEffect(() => {
    if (codBlocked && paymentMethod === "Cash on Delivery") {
      setPaymentMethod("UPI");
    }
  }, [codBlocked, paymentMethod]);

  const handlePincodeChange = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 6);
    setPincode(digits);
    setErrors((prev) => ({ ...prev, pincode: undefined }));
    const loc = lookupPincode(digits);
    if (loc) {
      setCity(loc.city);
      setStateName(loc.state);
      setErrors((prev) => ({ ...prev, city: undefined, state: undefined }));
    }
    if (isValidPincode(digits)) {
      saveSharedPincode(digits);
    }
  };

  const handleSendOtp = () => {
    if (!/^[6-9][0-9]{9}$/.test(phone.trim())) {
      setErrors((prev) => ({
        ...prev,
        phone: "Enter a valid 10-digit mobile number starting with 6–9 first.",
      }));
      fieldRefs.phone.current?.focus();
      return;
    }
    setErrors((prev) => ({ ...prev, phone: undefined, otp: undefined }));
    setOtpSent(true);
    setOtpVerified(false);
  };

  const handleOtpChange = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 6);
    setOtpInput(digits);
    setOtpVerified(digits === DEMO_COD_OTP);
    setErrors((prev) => ({ ...prev, otp: undefined }));
  };

  const validateExpiryNotPast = (exp: string): boolean => {
    const match = /^(0[1-9]|1[0-2])\/([0-9]{2})$/.exec(exp.trim());
    if (!match) return false;
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    return year > currentYear || (year === currentYear && month >= currentMonth);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    const nextErrors: FieldErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address for your GST invoice.";
    }
    if (!/^[6-9][0-9]{9}$/.test(phone.trim())) {
      nextErrors.phone = "Enter a 10-digit Indian mobile number starting with 6–9.";
    }
    if (!isValidPincode(pincode)) {
      nextErrors.pincode = "Enter a valid 6-digit Indian pincode.";
    }
    if (city.trim().length < 2) {
      nextErrors.city = "Please enter your city.";
    }
    if (stateName.trim().length < 2) {
      nextErrors.state = "Please enter your state.";
    }
    if (address.trim().length < 6) {
      nextErrors.address = "Please enter your flat, building, and street address.";
    }

    if (paymentMethod === "UPI") {
      if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        nextErrors.upi = "Enter a valid UPI ID (e.g. yourname@okaxis).";
      }
    } else if (paymentMethod === "Cards") {
      const cardDigits = cardNumber.replace(/\D/g, "");
      if (cardDigits.length < 13 || cardDigits.length > 19) {
        nextErrors.cardNumber = "Enter a valid 16-digit card number.";
      }
      if (!validateExpiryNotPast(cardExpiry)) {
        nextErrors.cardExpiry = "Enter a valid future expiry (MM/YY).";
      }
      if (!/^[0-9]{3,4}$/.test(cardCvv.trim())) {
        nextErrors.cardCvv = "Enter a 3 or 4 digit CVV.";
      }
      if (cardName.trim().length < 2) {
        nextErrors.cardName = "Enter the name printed on your card.";
      }
    } else if (paymentMethod === "Net Banking") {
      if (!selectedBank) nextErrors.bank = "Select a bank.";
    } else if (paymentMethod === "Wallets") {
      if (!selectedWallet) nextErrors.wallet = "Select a wallet.";
    } else if (paymentMethod === "Cash on Delivery") {
      if (codBlocked) {
        nextErrors.pincode = "Cash on Delivery is unavailable for pincodes starting with 79 or 80.";
      } else if (!otpSent || otpInput !== DEMO_COD_OTP) {
        nextErrors.otp = `Verify mobile with demo OTP ${DEMO_COD_OTP} for Cash on Delivery.`;
      }
    }

    const errorKeys = Object.keys(nextErrors) as (keyof FieldErrors)[];
    if (errorKeys.length > 0) {
      setErrors(nextErrors);
      const firstKey = errorKeys[0];
      fieldRefs[firstKey]?.current?.focus();
      return;
    }

    setErrors({});
    setIsProcessing(true);

    window.setTimeout(() => {
      placingOrderRef.current = true;
      const existing = loadOrders();
      const orderId = generateOrderId(existing);
      const estimatedDelivery = getEstimatedDeliveryDate(pincode);

      const newOrder: OrderRecord = {
        id: orderId,
        items: [...items],
        subtotal,
        discount,
        shipping: shippingFee,
        total,
        email: email.trim(),
        city: city.trim(),
        state: stateName.trim(),
        paymentMethod,
        estimatedDelivery,
        customer: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          pincode: pincode.trim(),
          city: city.trim(),
          state: stateName.trim(),
        },
        payment: paymentMethod,
        status: "Placed",
        createdAt: new Date().toISOString(),
      };

      saveOrder(newOrder);
      try {
        window.sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
      } catch {
        // Ignore storage errors
      }
      if (onOrderSuccess) {
        onOrderSuccess(newOrder);
        window.setTimeout(() => {
          clearBag();
        }, 50);
      } else {
        router.push(`/order/${orderId}`);
        window.setTimeout(() => {
          clearBag();
        }, 50);
      }
    }, 1500);
  };

  if (!bagMounted || (items.length === 0 && !placingOrderRef.current)) {
    return (
      <div className="mx-auto max-w-[1160px] px-4 py-12">
        <div className="h-8 w-48 animate-pulse rounded-full bg-blush/60" />
      </div>
    );
  }

  const orderSummaryBody = (
    <>
      <ul className="space-y-3 border-b border-border pb-4">
        {items.map((item) => (
          <li key={`${item.slug}-${item.size}`} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-blush">
                <ImageWithFallback
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                  fallbackTone="blush"
                />
              </div>
              <div>
                <div className="text-sm font-medium text-ink">{item.name}</div>
                <div className="text-xs text-muted">
                  {item.size} × {item.qty}
                </div>
              </div>
            </div>
            <span className="text-sm font-semibold text-ink">
              {formatINR(item.price * item.qty)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-2 text-sm">
        {coupon && discount > 0 && (
          <div className="flex justify-between text-sage">
            <span>Discount ({coupon})</span>
            <span>−{formatINR(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-muted">
          <span>Shipping (Standard 2–3 days)</span>
          <span className="font-medium text-ink">
            {shippingFee === 0 ? "Free" : formatINR(shippingFee)}
          </span>
        </div>
        <div className="flex items-baseline justify-between border-t border-border pt-3">
          <span className="text-base font-semibold text-ink">Total Payable</span>
          <div className="text-right">
            <div className="text-xl font-semibold text-ink">{formatINR(total)}</div>
            <div className="text-[11px] text-muted">Inclusive of all taxes</div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className={embeddedMobile ? "bg-ivory" : "min-h-screen bg-ivory"}>
      {/* Slim Header (hidden when embedded in /bag?step=pay) */}
      {!embeddedMobile && (
        <header className="border-b border-border bg-ivory">
          <div className="mx-auto grid h-16 max-w-[1160px] grid-cols-3 items-center px-4 sm:px-6 lg:px-8">
            <div>
              <Link
                href="/bag"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-muted hover:text-ink sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Bag</span>
              </Link>
            </div>

            <div className="text-center">
              <Link href="/" className="font-serif text-xl font-semibold text-ink">
                {BRAND_NAME}
              </Link>
            </div>

            <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-muted">
              <Lock className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              <span>Guest Checkout</span>
            </div>
          </div>
        </header>
      )}

      <main id={embeddedMobile ? undefined : "main-content"} className={embeddedMobile ? "px-4 py-4" : "mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10"}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Mobile collapsible In Your Bag card */}
          <div className="lg:hidden">
            <div className="rounded-[22px] border border-border bg-card p-4 shadow-xs">
              <button
                type="button"
                aria-expanded={mobileBagOpen}
                onClick={() => setMobileBagOpen((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-between text-left"
              >
                <span className="font-serif text-lg font-semibold text-ink">
                  In Your Bag ({totalCount})
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                  {formatINR(total)}
                  <ChevronDown
                    className={`h-4 w-4 text-muted transition-transform ${
                      mobileBagOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>
              {mobileBagOpen && <div className="mt-4 border-t border-border pt-4">{orderSummaryBody}</div>}
            </div>
          </div>

          {/* Left Column: Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-7">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-ink sm:text-[34px]">
                Guest Checkout
              </h1>
              <p className="mt-1 text-sm text-muted">
                No account required. We’ll send your order updates on WhatsApp and SMS.
              </p>
            </div>

            {/* Card 1: Contact & Phone Verification */}
            <section className="rounded-[22px] border border-border bg-card p-5 shadow-xs sm:p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                1. Contact &amp; Phone Verification
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-name" className="block text-xs font-medium text-ink">
                    Full Name
                  </label>
                  <input
                    ref={fieldRefs.name as React.RefObject<HTMLInputElement>}
                    id="co-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "co-name-err" : undefined}
                    placeholder="Aarav Deshmukh"
                    className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
                  />
                  {errors.name && (
                    <p id="co-name-err" role="alert" className="mt-1 text-xs text-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="co-email" className="block text-xs font-medium text-ink">
                    Email (for GST invoice)
                  </label>
                  <input
                    ref={fieldRefs.email as React.RefObject<HTMLInputElement>}
                    id="co-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "co-email-err" : undefined}
                    placeholder="aarav.d@example.in"
                    className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
                  />
                  {errors.email && (
                    <p id="co-email-err" role="alert" className="mt-1 text-xs text-error">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="co-phone" className="block text-xs font-medium text-ink">
                  Mobile Number (+91)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <div className="flex flex-1 items-center rounded-2xl border border-border bg-ivory px-4">
                    <span className="mr-2 text-sm font-medium text-muted">+91</span>
                    <input
                      ref={fieldRefs.phone as React.RefObject<HTMLInputElement>}
                      id="co-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "co-phone-err" : undefined}
                      placeholder="9820144512"
                      className="h-11 w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="h-11 shrink-0 rounded-full border border-border bg-card px-5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-blush/40"
                  >
                    Send OTP (COD)
                  </button>
                </div>
                {errors.phone && (
                  <p id="co-phone-err" role="alert" className="mt-1 text-xs text-error">
                    {errors.phone}
                  </p>
                )}

                <div aria-live="polite" aria-atomic="true">
                  {otpSent && (
                    <div className="mt-3 rounded-2xl border border-border bg-ivory p-3.5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <label htmlFor="co-otp" className="block text-xs font-semibold text-ink">
                            Enter 6-digit OTP
                          </label>
                          <p className="text-[11px] text-muted">Demo OTP: {DEMO_COD_OTP}</p>
                        </div>
                        <input
                          ref={fieldRefs.otp as React.RefObject<HTMLInputElement>}
                          id="co-otp"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) => handleOtpChange(e.target.value)}
                          aria-invalid={Boolean(errors.otp)}
                          aria-describedby={errors.otp ? "co-otp-err" : undefined}
                          placeholder="123456"
                          className="h-10 w-36 rounded-xl border border-border bg-card px-3 text-center text-sm font-semibold tracking-widest text-ink"
                        />
                      </div>
                      {otpVerified && (
                        <p className="mt-1.5 text-xs font-medium text-sage">
                          OTP verified for Cash on Delivery.
                        </p>
                      )}
                      {errors.otp && (
                        <p id="co-otp-err" role="alert" className="mt-1.5 text-xs text-error">
                          {errors.otp}
                        </p>
                      )}
                    </div>
                  )}
                  {!otpSent && errors.otp && (
                    <p id="co-otp-err" role="alert" className="mt-1.5 text-xs text-error">
                      {errors.otp}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Card 2: Delivery Address */}
            <section className="rounded-[22px] border border-border bg-card p-5 shadow-xs sm:p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                2. Delivery Address
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="co-pincode" className="block text-xs font-medium text-ink">
                    Pincode
                  </label>
                  <input
                    ref={fieldRefs.pincode as React.RefObject<HTMLInputElement>}
                    id="co-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                    aria-invalid={Boolean(errors.pincode)}
                    aria-describedby={errors.pincode ? "co-pincode-err" : undefined}
                    placeholder="400001"
                    className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
                  />
                  {errors.pincode && (
                    <p id="co-pincode-err" role="alert" className="mt-1 text-xs text-error">
                      {errors.pincode}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="co-city" className="block text-xs font-medium text-ink">
                    City (Auto-filled)
                  </label>
                  <input
                    ref={fieldRefs.city as React.RefObject<HTMLInputElement>}
                    id="co-city"
                    type="text"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setErrors((prev) => ({ ...prev, city: undefined }));
                    }}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? "co-city-err" : undefined}
                    placeholder="Mumbai"
                    className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
                  />
                  {errors.city && (
                    <p id="co-city-err" role="alert" className="mt-1 text-xs text-error">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="co-state" className="block text-xs font-medium text-ink">
                    State
                  </label>
                  <input
                    ref={fieldRefs.state as React.RefObject<HTMLInputElement>}
                    id="co-state"
                    type="text"
                    value={stateName}
                    onChange={(e) => {
                      setStateName(e.target.value);
                      setErrors((prev) => ({ ...prev, state: undefined }));
                    }}
                    aria-invalid={Boolean(errors.state)}
                    aria-describedby={errors.state ? "co-state-err" : undefined}
                    placeholder="Maharashtra"
                    className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
                  />
                  {errors.state && (
                    <p id="co-state-err" role="alert" className="mt-1 text-xs text-error">
                      {errors.state}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="co-address" className="block text-xs font-medium text-ink">
                  Flat / House No., Building, Street
                </label>
                <input
                  ref={fieldRefs.address as React.RefObject<HTMLInputElement>}
                  id="co-address"
                  type="text"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setErrors((prev) => ({ ...prev, address: undefined }));
                  }}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? "co-address-err" : undefined}
                  placeholder="402, Gulmohar Residency, Fort"
                  className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-ivory px-4 text-sm text-ink placeholder:text-muted"
                />
                {errors.address && (
                  <p id="co-address-err" role="alert" className="mt-1 text-xs text-error">
                    {errors.address}
                  </p>
                )}
              </div>
            </section>

            {/* Card 3: Payment Method */}
            <section className="rounded-[22px] border border-border bg-card p-5 shadow-xs sm:p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                3. Payment Method
              </h2>

              <div
                role="tablist"
                aria-label="Payment methods"
                className="mt-4 flex flex-wrap gap-2"
              >
                {PAYMENT_TABS.map((tab) => {
                  const isActive = paymentMethod === tab;
                  const disabled = tab === "Cash on Delivery" && codBlocked;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      disabled={disabled}
                      onClick={() => setPaymentMethod(tab)}
                      className={`inline-flex h-10 items-center rounded-full border px-4 text-xs font-medium transition-colors ${
                        disabled
                          ? "cursor-not-allowed border-border bg-ivory text-muted opacity-50"
                          : isActive
                            ? "border-primary bg-blush/85 font-semibold text-primary"
                            : "border-border bg-card text-ink hover:border-primary/40"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              {codBlocked && (
                <p className="mt-2 text-xs text-error">
                  Cash on Delivery is unavailable for pincodes starting with 79 or 80.
                </p>
              )}

              {/* Active payment panel */}
              <div className="mt-4 rounded-2xl border border-border bg-ivory/70 p-4">
                {paymentMethod === "UPI" && (
                  <div>
                    <p className="text-xs text-muted">
                      Pay instantly with GPay, PhonePe, Paytm, or any BHIM UPI ID.
                    </p>
                    <label htmlFor="co-upi" className="sr-only">
                      UPI ID
                    </label>
                    <input
                      ref={fieldRefs.upi as React.RefObject<HTMLInputElement>}
                      id="co-upi"
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        setErrors((prev) => ({ ...prev, upi: undefined }));
                      }}
                      aria-invalid={Boolean(errors.upi)}
                      aria-describedby={errors.upi ? "co-upi-err" : undefined}
                      placeholder="yourname@okaxis"
                      className="mt-2.5 h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
                    />
                    {errors.upi && (
                      <p id="co-upi-err" role="alert" className="mt-1.5 text-xs text-error">
                        {errors.upi}
                      </p>
                    )}
                  </div>
                )}

                {paymentMethod === "Cards" && (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="co-card-num" className="block text-xs font-medium text-ink">
                        Card Number (Demo — never stored)
                      </label>
                      <input
                        ref={fieldRefs.cardNumber as React.RefObject<HTMLInputElement>}
                        id="co-card-num"
                        type="text"
                        inputMode="numeric"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
                          const formatted = raw.replace(/(.{4})/g, "$1 ").trim();
                          setCardNumber(formatted);
                          setErrors((prev) => ({ ...prev, cardNumber: undefined }));
                        }}
                        aria-invalid={Boolean(errors.cardNumber)}
                        aria-describedby={errors.cardNumber ? "co-card-num-err" : undefined}
                        placeholder="4532 1100 2200 3300"
                        className="mt-1 h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
                      />
                      {errors.cardNumber && (
                        <p id="co-card-num-err" role="alert" className="mt-1 text-xs text-error">
                          {errors.cardNumber}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="co-card-exp" className="block text-xs font-medium text-ink">
                          Expiry (MM/YY)
                        </label>
                        <input
                          ref={fieldRefs.cardExpiry as React.RefObject<HTMLInputElement>}
                          id="co-card-exp"
                          type="text"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => {
                            let val = e.target.value.replace(/[^\d/]/g, "");
                            if (val.length === 2 && !val.includes("/") && cardExpiry.length === 1) {
                              val = `${val}/`;
                            }
                            setCardExpiry(val.slice(0, 5));
                            setErrors((prev) => ({ ...prev, cardExpiry: undefined }));
                          }}
                          aria-invalid={Boolean(errors.cardExpiry)}
                          aria-describedby={errors.cardExpiry ? "co-card-exp-err" : undefined}
                          placeholder="08/28"
                          className="mt-1 h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
                        />
                        {errors.cardExpiry && (
                          <p id="co-card-exp-err" role="alert" className="mt-1 text-xs text-error">
                            {errors.cardExpiry}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="co-card-cvv" className="block text-xs font-medium text-ink">
                          CVV
                        </label>
                        <input
                          ref={fieldRefs.cardCvv as React.RefObject<HTMLInputElement>}
                          id="co-card-cvv"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => {
                            setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4));
                            setErrors((prev) => ({ ...prev, cardCvv: undefined }));
                          }}
                          aria-invalid={Boolean(errors.cardCvv)}
                          aria-describedby={errors.cardCvv ? "co-card-cvv-err" : undefined}
                          placeholder="123"
                          className="mt-1 h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
                        />
                        {errors.cardCvv && (
                          <p id="co-card-cvv-err" role="alert" className="mt-1 text-xs text-error">
                            {errors.cardCvv}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="co-card-name" className="block text-xs font-medium text-ink">
                        Name on Card
                      </label>
                      <input
                        ref={fieldRefs.cardName as React.RefObject<HTMLInputElement>}
                        id="co-card-name"
                        type="text"
                        value={cardName}
                        onChange={(e) => {
                          setCardName(e.target.value);
                          setErrors((prev) => ({ ...prev, cardName: undefined }));
                        }}
                        aria-invalid={Boolean(errors.cardName)}
                        aria-describedby={errors.cardName ? "co-card-name-err" : undefined}
                        placeholder="Aarav Deshmukh"
                        className="mt-1 h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-ink placeholder:text-muted"
                      />
                      {errors.cardName && (
                        <p id="co-card-name-err" role="alert" className="mt-1 text-xs text-error">
                          {errors.cardName}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {paymentMethod === "Net Banking" && (
                  <div>
                    <label htmlFor="co-bank" className="block text-xs font-medium text-ink">
                      Choose Bank
                    </label>
                    <select
                      ref={fieldRefs.bank as React.RefObject<HTMLSelectElement>}
                      id="co-bank"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-ink"
                    >
                      {BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {paymentMethod === "Wallets" && (
                  <div>
                    <label htmlFor="co-wallet" className="block text-xs font-medium text-ink">
                      Choose Wallet
                    </label>
                    <select
                      ref={fieldRefs.wallet as React.RefObject<HTMLSelectElement>}
                      id="co-wallet"
                      value={selectedWallet}
                      onChange={(e) => setSelectedWallet(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-ink"
                    >
                      {WALLETS.map((wallet) => (
                        <option key={wallet} value={wallet}>
                          {wallet}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {paymentMethod === "Cash on Delivery" && (
                  <div className="space-y-1.5 text-xs text-muted">
                    <p className="font-medium text-ink">
                      Pay in cash or UPI upon delivery.
                    </p>
                    <p>
                      Click <strong>Send OTP (COD)</strong> above and enter{" "}
                      <strong>{DEMO_COD_OTP}</strong> to confirm your mobile number.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Mobile Submit CTA */}
            <div className="lg:hidden">
              <button
                type="submit"
                disabled={isProcessing}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                {isProcessing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>
                  {isProcessing
                    ? "Processing…"
                    : paymentMethod === "Cash on Delivery"
                      ? "Place COD Order"
                      : `Pay ${formatINR(total)}`}
                </span>
              </button>
            </div>
          </form>

          {/* Right Column: Sticky In Your Bag (Desktop) */}
          <aside className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-6 rounded-[22px] border border-border bg-card p-6 shadow-xs">
              <h2 className="font-serif text-xl font-semibold text-ink">
                In Your Bag ({totalCount})
              </h2>
              <div className="mt-4">{orderSummaryBody}</div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={(e) => {
                  const form = e.currentTarget
                    .closest("main")
                    ?.querySelector("form");
                  form?.requestSubmit();
                }}
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                {isProcessing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>
                  {isProcessing
                    ? "Processing…"
                    : paymentMethod === "Cash on Delivery"
                      ? "Place COD Order"
                      : `Pay ${formatINR(total)}`}
                </span>
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
