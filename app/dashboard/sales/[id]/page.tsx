"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Printer,
  CheckCircle,
  Receipt,
  Store,
  Calendar,
  User,
} from "lucide-react";

interface Sale {
  id: string;
  invoiceNo: string;
  customer: {
    name: string | null;
    phone: string | null;
    email: string | null;
  } | null;
  user: { name: string };
  totalAmount: number;
  discount: number;
  tax: number;
  finalAmount: number;
  status: string;
  notes: string | null;
  createdAt: string;
  items: {
    product: { name: string; sku: string };
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  payments: {
    amount: number;
    method: string;
    referenceNo: string | null;
    createdAt: string;
  }[];
}

export default function SaleReceiptPage() {
  const params = useParams();
  const saleId = params.id as string;

  const [sale, setSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSale();
  }, [saleId]);

  async function fetchSale() {
    try {
      const res = await fetch(`/api/sales/${saleId}`);
      if (res.ok) {
        const data = await res.json();
        setSale(data);
      }
    } catch (error) {
      console.error("Failed to fetch sale:", error);
    } finally {
      setLoading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!sale) {
    return (
      <div className="text-center">
        <p className="text-muted-foreground">Sale not found</p>
        <Link
          href="/dashboard/sales"
          className="mt-4 inline-block text-primary hover:underline"
        >
          Back to sales
        </Link>
      </div>
    );
  }

  return (
    <div className="print-container">
      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          /* Hide everything except the receipt */
          body * {
            visibility: hidden;
          }
          .print-receipt,
          .print-receipt * {
            visibility: visible;
          }
          .print-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 20px;
          }
          /* Hide buttons and navigation */
          .no-print {
            display: none !important;
          }
          /* Ensure single page */
          .print-receipt {
            page-break-inside: avoid;
          }
        }
      `}</style>

      {/* Navigation - Hidden when printing */}
      <div className="mb-6 flex items-center gap-4 no-print">
        <Link
          href="/dashboard/sales"
          className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Receipt
          </h1>
          <p className="mt-1 text-muted-foreground">{sale.invoiceNo}</p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium text-card-foreground transition-colors hover:bg-accent"
        >
          <Printer className="h-4 w-4" />
          Print
        </button>
      </div>

      {/* Receipt - Only this prints */}
      <div className="print-receipt mx-auto max-w-md">
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm dark:bg-white">
          {/* Header */}
          <div className="border-b-2 border-primary pb-4 text-center">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Store className="h-7 w-7 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-primary">
              Sparks Collections
            </h2>
            <p className="text-xs text-gray-500">
              Smart Clothing Store & Wedding Suit Rental
            </p>
            <p className="mt-1 text-xs text-gray-500">Nairobi, Kenya</p>

            <div className="mt-3 flex items-center justify-center gap-2 text-sm">
              <Receipt className="h-4 w-4 text-gray-400" />
              <span className="font-bold text-gray-800">{sale.invoiceNo}</span>
            </div>
            <div className="mt-1 flex items-center justify-center gap-2 text-xs text-gray-500">
              <Calendar className="h-3 w-3" />
              {new Date(sale.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
            <div className="mt-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                <CheckCircle className="h-3 w-3" />
                {sale.status}
              </span>
            </div>
          </div>

          {/* Customer */}
          {sale.customer && (
            <div className="border-b border-gray-200 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
                <User className="h-4 w-4 text-primary" />
                Customer
              </div>
              <p className="mt-1 text-xs text-gray-600">
                {sale.customer.name}
                {sale.customer.phone && ` • ${sale.customer.phone}`}
              </p>
            </div>
          )}

          {/* Items */}
          <div className="border-b border-gray-200 py-3">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="pb-2 font-medium">Item</th>
                  <th className="pb-2 text-right font-medium">Qty</th>
                  <th className="pb-2 text-right font-medium">Price</th>
                  <th className="pb-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sale.items.map((item, index) => (
                  <tr key={index}>
                    <td className="py-2">
                      <p className="font-medium text-gray-800">
                        {item.product.name}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {item.product.sku}
                      </p>
                    </td>
                    <td className="py-2 text-right">{item.quantity}</td>
                    <td className="py-2 text-right text-gray-600">
                      {Number(item.unitPrice).toLocaleString()}
                    </td>
                    <td className="py-2 text-right font-medium text-gray-800">
                      {Number(item.total).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-b border-gray-200 py-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium">
                  KES {Number(sale.totalAmount).toLocaleString()}
                </span>
              </div>
              {Number(sale.discount) > 0 && (
                <div className="flex justify-between text-xs text-green-600">
                  <span>Discount</span>
                  <span className="font-medium">
                    - KES {Number(sale.discount).toLocaleString()}
                  </span>
                </div>
              )}
              {Number(sale.tax) > 0 && (
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Tax</span>
                  <span className="font-medium">
                    + KES {Number(sale.tax).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-2">
                <span className="text-sm font-bold text-gray-800">TOTAL</span>
                <span className="text-lg font-bold text-primary">
                  KES {Number(sale.finalAmount).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="border-b border-gray-200 py-3">
            <p className="text-xs font-medium text-gray-800 mb-1">Payment</p>
            {sale.payments.map((payment, index) => (
              <div key={index} className="flex justify-between text-xs">
                <span className="text-gray-600">
                  {payment.method}
                  {payment.referenceNo && ` (${payment.referenceNo})`}
                </span>
                <span className="font-medium text-gray-800">
                  KES {Number(payment.amount).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="pt-4 text-center">
            <p className="text-xs text-gray-500">
              Thank you for shopping with us!
            </p>
            <p className="mt-1 text-[10px] text-gray-400">
              Served by: {sale.user.name}
            </p>
            {sale.notes && (
              <p className="mt-2 text-[10px] text-gray-400">
                Notes: {sale.notes}
              </p>
            )}
            <div className="mt-4">
              <div className="mx-auto h-8 w-32 bg-gray-100 rounded flex items-center justify-center">
                <span className="text-[10px] text-gray-400 tracking-widest">
                  BARCODE
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
