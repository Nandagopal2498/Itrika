import {
  BRAND_NAME,
  SUPPORT_EMAIL,
  SUPPORT_PHONE_DISPLAY,
} from "@/lib/constants";
import { OrderRecord } from "@/lib/orders";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function formatMoney2(n: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function buildInvoiceHtml(order: OrderRecord): string {
  const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const buyerEmail = order.email ?? order.customer.email ?? "";
  const buyerCity = order.city ?? order.customer.city ?? "";
  const buyerState = order.state ?? order.customer.state ?? "";
  const paymentLabel = order.paymentMethod ?? order.payment;

  let totalTaxable = 0;
  let totalGst = 0;

  const rowsHtml = order.items
    .map((item) => {
      const lineTotal = round2(item.price * item.qty);
      const taxable = round2(lineTotal / 1.18);
      const gst = round2(lineTotal - taxable);
      totalTaxable = round2(totalTaxable + taxable);
      totalGst = round2(totalGst + gst);

      return `
        <tr>
          <td>
            <strong>${escapeHtml(item.name)}</strong><br />
            <span class="muted">${escapeHtml(item.size)}${item.giftWrap ? " · Linen gift wrap" : ""}</span>
          </td>
          <td class="num">${item.qty}</td>
          <td class="num">${formatMoney2(taxable)}</td>
          <td class="num">${formatMoney2(gst)}</td>
          <td class="num"><strong>${formatMoney2(lineTotal)}</strong></td>
        </tr>
      `;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>GST Invoice — ${escapeHtml(order.id)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #2A2024; background: #FAF6F1; margin: 0; padding: 32px; }
    .sheet { max-width: 760px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E8DDD8; border-radius: 16px; padding: 32px; }
    .demo-mark { display: inline-block; background: #F3E1DF; color: #A8485A; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.04em; text-transform: uppercase; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #E8DDD8; padding-bottom: 20px; margin-bottom: 24px; }
    h1 { margin: 8px 0 4px; font-size: 24px; }
    .muted { color: #65595D; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { padding: 10px 8px; border-bottom: 1px solid #E8DDD8; text-align: left; }
    th { font-size: 11px; text-transform: uppercase; color: #65595D; }
    .num { text-align: right; white-space: nowrap; }
    .totals { margin-top: 20px; margin-left: auto; max-width: 300px; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; padding: 5px 0; }
    .totals-final { border-top: 1px solid #2A2024; margin-top: 6px; padding-top: 8px; font-size: 16px; font-weight: 700; }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .sheet { border: none; border-radius: 0; padding: 16px; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <span class="demo-mark">Demo invoice</span>
        <h1>${escapeHtml(BRAND_NAME)}</h1>
        <div class="muted">${escapeHtml(SUPPORT_PHONE_DISPLAY)} · ${escapeHtml(SUPPORT_EMAIL)}</div>
      </div>
      <div style="text-align: right; font-size: 13px;">
        <div><strong>Invoice No:</strong> INV-${escapeHtml(order.id)}</div>
        <div><strong>Order ID:</strong> ${escapeHtml(order.id)}</div>
        <div><strong>Date:</strong> ${escapeHtml(invoiceDate)}</div>
        <div><strong>Payment:</strong> ${escapeHtml(String(paymentLabel))}</div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="muted" style="text-transform: uppercase; font-weight: 600;">Billed &amp; Shipped To</div>
        <div style="margin-top: 6px;">
          <strong>${escapeHtml(order.customer.name)}</strong><br />
          ${escapeHtml(order.customer.address)}<br />
          ${buyerCity ? `${escapeHtml(buyerCity)}, ` : ""}${buyerState ? `${escapeHtml(buyerState)} ` : ""}${escapeHtml(order.customer.pincode)}<br />
          Phone: +91 ${escapeHtml(order.customer.phone)}<br />
          ${buyerEmail ? `Email: ${escapeHtml(buyerEmail)}` : ""}
        </div>
      </div>
      <div>
        <div class="muted" style="text-transform: uppercase; font-weight: 600;">Tax Note</div>
        <p class="muted" style="margin-top: 6px; line-height: 1.5;">
          All prices are inclusive of 18% GST. Taxable value and GST (18%) are broken down per line item below.
        </p>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th class="num">Qty</th>
          <th class="num">Taxable Value</th>
          <th class="num">GST (18%)</th>
          <th class="num">Line Total</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row"><span>Taxable Value</span><span>${formatMoney2(totalTaxable)}</span></div>
      <div class="totals-row"><span>Included GST (18%)</span><span>${formatMoney2(totalGst)}</span></div>
      <div class="totals-row"><span>Subtotal (incl. GST)</span><span>${formatMoney2(order.subtotal)}</span></div>
      ${order.discount > 0 ? `<div class="totals-row"><span>Coupon Discount</span><span>−${formatMoney2(order.discount)}</span></div>` : ""}
      <div class="totals-row"><span>Shipping</span><span>${order.shipping === 0 ? "Free" : formatMoney2(order.shipping)}</span></div>
      <div class="totals-row totals-final"><span>Total Payable</span><span>${formatMoney2(order.total)}</span></div>
    </div>
  </div>
</body>
</html>`;
}

export function downloadGstInvoice(order: OrderRecord): void {
  const html = buildInvoiceHtml(order);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `itrika-invoice-${order.id}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
