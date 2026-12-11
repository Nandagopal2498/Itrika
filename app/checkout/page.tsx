import React from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/constants";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: `Guest Checkout | ${BRAND_NAME}`,
  description: "Complete your Itrika order with guest checkout.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
