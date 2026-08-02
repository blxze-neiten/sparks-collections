"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Receipt, ShoppingCart } from "lucide-react";

interface Sale {
  id: string;
  invoiceNo: string;
  customer: { name: string | null; phone: string | null } | null;
  finalAmount: number;
  status: string;
  createdAt: string;
  items: {
    product: { name: string };
    quantity: number;
  }[];
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchSales();
  }, []);

  async function fetchSales() {
    try {
      const res = await fetch("/api/sales");
      const data = await res.json();
      setSales(data);
    } catch (error) {
      console.error("Failed to fetch sales:", error);
    } finally {
      setLoading(false);
    }
  }

  const filteredSales = sales.filter(
    (sale) =>
      sale.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
      (sale.customer?.name &&
        sale.customer.name.toLowerCase().includes(search.toLowerCase())),
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Sales
          </h1>
          <p className="mt-1 text-muted-foreground">
            Point of Sale transactions and receipts
          </p>
        </div>
        <Link
          href="/dashboard/sales/new"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Sale
        </Link>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by invoice or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2 sm:max-w-md"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filteredSales.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
            <ShoppingCart className="mx-auto mb-2 h-8 w-8 opacity-50" />
            No sales found
          </div>
        ) : (
          filteredSales.map((sale) => (
            <Link
              key={sale.id}
              href={`/dashboard/sales/${sale.id}`}
              className="block rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-muted/30"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <Receipt className="h-5 w-5 text-primary" />
                    <span className="font-bold text-foreground">
                      {sale.invoiceNo}
                    </span>
                    <span className="rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-medium text-green-500">
                      {sale.status}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span>{sale.customer?.name || "Walk-in Customer"}</span>
                    <span>
                      {sale.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                      items
                    </span>
                    <span>
                      {new Date(sale.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary">
                    KES {Number(sale.finalAmount).toLocaleString()}
                  </p>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
