"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Smartphone, AlertCircle } from "lucide-react";

interface PendingSale {
  id: string;
  invoiceNo: string;
  finalAmount: number;
  mpesaPhone: string | null;
  mpesaStatus: string | null;
  createdAt: string;
  customer: { name: string | null } | null;
}

export default function PendingPaymentsPage() {
  const [pending, setPending] = useState<PendingSale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPending();
  }, []);

  async function fetchPending() {
    try {
      const res = await fetch("/api/sales");
      if (res.ok) {
        const allSales = await res.json();
        const pendingOnly = allSales.filter(
          (s: any) => s.status === "PENDING" || s.mpesaStatus === "PENDING",
        );
        setPending(pendingOnly);
      }
    } catch (error) {
      console.error("Failed to fetch pending:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/dashboard/sales"
          className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Pending M-Pesa Payments
          </h1>
          <p className="mt-1 text-muted-foreground">
            Sales waiting for M-Pesa confirmation
          </p>
        </div>
      </div>

      {pending.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
          <Clock className="mx-auto mb-2 h-8 w-8 opacity-50" />
          No pending payments
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((sale) => (
            <div
              key={sale.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/10">
                  <Smartphone className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="font-medium text-card-foreground">
                    {sale.invoiceNo}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {sale.customer?.name || "Walk-in"} · {sale.mpesaPhone}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">
                  KES {Number(sale.finalAmount).toLocaleString()}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs font-medium text-orange-500">
                  <AlertCircle className="h-3 w-3" />
                  Waiting for payment
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
