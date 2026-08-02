"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  CalendarDays,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
} from "lucide-react";

interface Rental {
  id: string;
  invoiceNo: string;
  customer: { name: string; phone: string };
  startDate: string;
  endDate: string;
  returnDate: string | null;
  deposit: number;
  totalAmount: number;
  status: string;
  items: {
    product: { name: string; sku: string };
    quantity: number;
  }[];
}

export default function RentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<
    "ALL" | "ACTIVE" | "RETURNED" | "OVERDUE"
  >("ALL");

  useEffect(() => {
    fetchRentals();
  }, []);

  async function fetchRentals() {
    try {
      const res = await fetch("/api/rentals");
      const data = await res.json();
      setRentals(data);
    } catch (error) {
      console.error("Failed to fetch rentals:", error);
    } finally {
      setLoading(false);
    }
  }

  function isOverdue(rental: Rental) {
    if (rental.status !== "ACTIVE") return false;
    return new Date(rental.endDate) < new Date();
  }

  function getStatusConfig(rental: Rental) {
    if (rental.status === "RETURNED") {
      return {
        label: "Returned",
        color: "bg-green-500/10 text-green-500",
        icon: CheckCircle,
      };
    }
    if (isOverdue(rental)) {
      return {
        label: "Overdue",
        color: "bg-destructive/10 text-destructive",
        icon: AlertTriangle,
      };
    }
    return {
      label: "Active",
      color: "bg-primary/10 text-primary",
      icon: Clock,
    };
  }

  const filteredRentals = rentals.filter((rental) => {
    if (filter === "ALL") return true;
    if (filter === "OVERDUE") return isOverdue(rental);
    return rental.status === filter;
  });

  const activeCount = rentals.filter(
    (r) => r.status === "ACTIVE" && !isOverdue(r),
  ).length;
  const overdueCount = rentals.filter((r) => isOverdue(r)).length;
  const returnedCount = rentals.filter((r) => r.status === "RETURNED").length;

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
            Rentals
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage wedding suit rentals and bookings
          </p>
        </div>
        <Link
          href="/dashboard/rentals/new"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Rental
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-xs text-muted-foreground">Active Rentals</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{overdueCount}</p>
              <p className="text-xs text-muted-foreground">Overdue</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
              <CheckCircle className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{returnedCount}</p>
              <p className="text-xs text-muted-foreground">Returned</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(["ALL", "ACTIVE", "OVERDUE", "RETURNED"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-card-foreground hover:bg-accent"
            }`}
          >
            {f === "ALL"
              ? "All Rentals"
              : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Rentals List */}
      <div className="space-y-3">
        {filteredRentals.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
            <CalendarDays className="mx-auto mb-2 h-8 w-8 opacity-50" />
            No rentals found
          </div>
        ) : (
          filteredRentals.map((rental) => {
            const status = getStatusConfig(rental);
            const StatusIcon = status.icon;

            return (
              <Link
                key={rental.id}
                href={`/dashboard/rentals/${rental.id}`}
                className="block rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-muted/30"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-foreground">
                        {rental.invoiceNo}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.color}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        {rental.customer.name}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {new Date(rental.startDate).toLocaleDateString(
                          "en-GB",
                        )}{" "}
                        → {new Date(rental.endDate).toLocaleDateString("en-GB")}
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {rental.items
                        .map((item) => `${item.quantity}x ${item.product.name}`)
                        .join(", ")}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">
                      KES {Number(rental.totalAmount).toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Deposit: KES {Number(rental.deposit).toLocaleString()}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
