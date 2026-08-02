"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  User,
  Clock,
  CheckCircle,
  AlertTriangle,
  Package,
  Receipt,
  Calculator,
} from "lucide-react";

interface Rental {
  id: string;
  invoiceNo: string;
  customer: {
    name: string;
    phone: string;
    email: string | null;
    address: string | null;
  };
  user: { name: string };
  startDate: string;
  endDate: string;
  returnDate: string | null;
  deposit: number;
  totalAmount: number;
  lateFee: number;
  damageFee: number;
  status: string;
  notes: string | null;
  items: {
    product: {
      name: string;
      sku: string;
      price: number;
    };
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  payments: {
    amount: number;
    method: string;
    createdAt: string;
  }[];
}

export default function RentalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rentalId = params.id as string;

  const [rental, setRental] = useState<Rental | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingReturn, setProcessingReturn] = useState(false);
  const [lateFee, setLateFee] = useState("");
  const [damageFee, setDamageFee] = useState("");
  const [returnNotes, setReturnNotes] = useState("");
  const [showCalculation, setShowCalculation] = useState(false);

  useEffect(() => {
    fetchRental();
  }, [rentalId]);

  async function fetchRental() {
    try {
      const res = await fetch(`/api/rentals/${rentalId}`);
      if (res.ok) {
        const data = await res.json();
        setRental(data);
      }
    } catch (error) {
      console.error("Failed to fetch rental:", error);
    } finally {
      setLoading(false);
    }
  }

  function isOverdue() {
    if (!rental || rental.status !== "ACTIVE") return false;
    return new Date(rental.endDate) < new Date();
  }

  function getDaysOverdue() {
    if (!rental || !isOverdue()) return 0;
    const diff = new Date().getTime() - new Date(rental.endDate).getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  // DYNAMIC LATE FEE CALCULATION
  // Base rate: 2% of item value per day overdue
  // Market rate multiplier based on demand (simplified)
  function calculateLateFee() {
    const days = getDaysOverdue();
    if (days <= 0 || !rental) return 0;

    let totalLateFee = 0;

    rental.items.forEach((item) => {
      const itemValue = Number(item.unitPrice);
      const baseRate = 0.02; // 2% per day
      const marketMultiplier = getMarketMultiplier(item.product.name);
      const dailyFee = itemValue * baseRate * marketMultiplier;
      totalLateFee += dailyFee * item.quantity * days;
    });

    return Math.round(totalLateFee);
  }

  // Market rate multiplier based on item type
  // Wedding items have higher demand = higher fees
  function getMarketMultiplier(productName: string): number {
    const name = productName.toLowerCase();
    if (name.includes("wedding") || name.includes("tuxedo")) return 2.5;
    if (name.includes("suit") || name.includes("official")) return 2.0;
    if (name.includes("shoe") || name.includes("leather")) return 1.5;
    if (name.includes("shirt") || name.includes("tie")) return 1.0;
    return 1.2;
  }

  function applyCalculatedLateFee() {
    const calculated = calculateLateFee();
    setLateFee(calculated.toString());
    setShowCalculation(false);
  }

  async function handleReturn() {
    if (!confirm("Are you sure you want to process this return?")) return;

    setProcessingReturn(true);
    try {
      const res = await fetch(`/api/rentals/${rentalId}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lateFee: parseFloat(lateFee) || 0,
          damageFee: parseFloat(damageFee) || 0,
          notes: returnNotes || null,
        }),
      });

      if (res.ok) {
        router.push("/dashboard/rentals");
        router.refresh();
      } else {
        alert("Failed to process return");
      }
    } catch (error) {
      console.error("Failed to process return:", error);
      alert("Failed to process return");
    } finally {
      setProcessingReturn(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!rental) {
    return (
      <div className="text-center">
        <p className="text-muted-foreground">Rental not found</p>
        <Link
          href="/dashboard/rentals"
          className="mt-4 inline-block text-primary hover:underline"
        >
          Back to rentals
        </Link>
      </div>
    );
  }

  const totalPaid = rental.payments.reduce(
    (sum, p) => sum + Number(p.amount),
    0,
  );
  const balanceDue =
    Number(rental.totalAmount) +
    Number(rental.lateFee) +
    Number(rental.damageFee) -
    totalPaid;
  const calculatedLateFee = calculateLateFee();
  const daysOverdue = getDaysOverdue();

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/dashboard/rentals"
          className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-primary">
              {rental.invoiceNo}
            </h1>
            {rental.status === "RETURNED" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-medium text-green-500">
                <CheckCircle className="h-3 w-3" />
                Returned
              </span>
            ) : isOverdue() ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                <AlertTriangle className="h-3 w-3" />
                Overdue ({daysOverdue} days)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                <Clock className="h-3 w-3" />
                Active
              </span>
            )}
          </div>
          <p className="mt-1 text-muted-foreground">Wedding Suit Rental</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Customer Info */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-card-foreground">
            Customer
          </h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-card-foreground">
                  {rental.customer.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {rental.customer.phone}
                </p>
              </div>
            </div>
            {rental.customer.email && (
              <p className="text-sm text-muted-foreground">
                {rental.customer.email}
              </p>
            )}
            {rental.customer.address && (
              <p className="text-sm text-muted-foreground">
                {rental.customer.address}
              </p>
            )}
          </div>
        </div>

        {/* Rental Dates */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-card-foreground">
            Rental Period
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Start Date</span>
              <span className="text-sm font-medium">
                {new Date(rental.startDate).toLocaleDateString("en-GB")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">End Date</span>
              <span className="text-sm font-medium">
                {new Date(rental.endDate).toLocaleDateString("en-GB")}
              </span>
            </div>
            {rental.returnDate && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Returned On
                </span>
                <span className="text-sm font-medium text-green-500">
                  {new Date(rental.returnDate).toLocaleDateString("en-GB")}
                </span>
              </div>
            )}
            {isOverdue() && (
              <div className="rounded-lg bg-destructive/10 p-3">
                <p className="text-sm font-medium text-destructive">
                  Overdue by {daysOverdue} days
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Late fee calculated at 2% of item value per day, adjusted by
                  market demand
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Financial Summary */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-card-foreground">
            Financial Summary
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Rental Amount
              </span>
              <span className="text-sm font-medium">
                KES {Number(rental.totalAmount).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Deposit</span>
              <span className="text-sm font-medium">
                KES {Number(rental.deposit).toLocaleString()}
              </span>
            </div>
            {Number(rental.lateFee) > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-destructive">Late Fee</span>
                <span className="text-sm font-medium text-destructive">
                  KES {Number(rental.lateFee).toLocaleString()}
                </span>
              </div>
            )}
            {Number(rental.damageFee) > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-destructive">Damage Fee</span>
                <span className="text-sm font-medium text-destructive">
                  KES {Number(rental.damageFee).toLocaleString()}
                </span>
              </div>
            )}
            <div className="border-t border-border pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-card-foreground">
                  Balance Due
                </span>
                <span className="text-lg font-bold text-primary">
                  KES {balanceDue.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rental Items */}
      <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-card-foreground">
          Rental Items
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Product
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  SKU
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Qty
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Unit Price
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Total
                </th>
                {isOverdue() && (
                  <th className="px-4 py-3 font-medium text-muted-foreground">
                    Daily Late Fee
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rental.items.map((item, index) => {
                const dailyFee = isOverdue()
                  ? Math.round(
                      Number(item.unitPrice) *
                        0.02 *
                        getMarketMultiplier(item.product.name),
                    )
                  : 0;

                return (
                  <tr key={index}>
                    <td className="px-4 py-3 font-medium">
                      {item.product.name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {item.product.sku}
                    </td>
                    <td className="px-4 py-3">{item.quantity}</td>
                    <td className="px-4 py-3">
                      KES {Number(item.unitPrice).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      KES {Number(item.total).toLocaleString()}
                    </td>
                    {isOverdue() && (
                      <td className="px-4 py-3 text-destructive font-medium">
                        KES {dailyFee.toLocaleString()}/day
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Return Section - Only show for active rentals */}
      {rental.status === "ACTIVE" && (
        <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-card-foreground">
            Process Return
          </h2>

          {/* Dynamic Late Fee Calculation */}
          {isOverdue() && (
            <div className="mb-6 rounded-lg bg-primary/5 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-primary" />
                  <span className="font-medium text-card-foreground">
                    Auto-Calculated Late Fee
                  </span>
                </div>
                <span className="text-xl font-bold text-primary">
                  KES {calculatedLateFee.toLocaleString()}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Based on {daysOverdue} day(s) overdue × 2% of item value ×
                market multiplier
              </p>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={applyCalculatedLateFee}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Apply Calculated Fee
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-card-foreground">
                Late Fee (KES)
              </label>
              <input
                type="number"
                step="0.01"
                value={lateFee}
                onChange={(e) => setLateFee(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-card-foreground">
                Damage Fee (KES)
              </label>
              <input
                type="number"
                step="0.01"
                value={damageFee}
                onChange={(e) => setDamageFee(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-card-foreground">
                Return Notes
              </label>
              <input
                type="text"
                value={returnNotes}
                onChange={(e) => setReturnNotes(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
                placeholder="Condition of items..."
              />
            </div>
          </div>
          <button
            onClick={handleReturn}
            disabled={processingReturn}
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-green-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-600 disabled:opacity-50"
          >
            <CheckCircle className="h-4 w-4" />
            {processingReturn ? "Processing..." : "Process Return"}
          </button>
        </div>
      )}

      {rental.notes && (
        <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-card-foreground">
            Notes
          </h2>
          <p className="text-sm text-muted-foreground">{rental.notes}</p>
        </div>
      )}
    </div>
  );
}
