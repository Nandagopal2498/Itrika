import React from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/constants";
import { OrderConfirmationClient } from "@/components/order/OrderConfirmationClient";

export const metadata: Metadata = {
  title: `Order Confirmed | ${BRAND_NAME}`,
  description: "Your Itrika guest order confirmation and GST invoice.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderConfirmationClient orderId={decodeURIComponent(id)} />;
}
