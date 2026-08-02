"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Gift,
  Calendar,
  ShoppingCart,
  CalendarDays,
  Receipt,
} from "lucide-react";

interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  address: string | null;
  city: string | null;
  dateOfBirth: string | null;
  loyaltyPoints: number;
  notes: string | null;
  createdAt: string;
}

interface Sale {
  id: string;
  invoiceNo: string;
  finalAmount: number;
  status: string;
  createdAt: string;
  items: {
    product: { name: string };
    quantity: number;
    unitPrice: number;
  }[];
}

interface Rental {
  id: string;
  invoiceNo: string;
  startDate: string;
  endDate: string;
  returnDate: string | null;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: {
    product: { name: string };
    quantity: number;
    unitPrice: number;
  }[];
}

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [customerRes, historyRes] = await Promise.all([
          fetch(`/api/customers/${customerId}`),
          fetch(`/api/customers/${customerId}/history`),
        ]);

        if (customerRes.ok) {
          const customerData = await customerRes.json();
          setCustomer(customerData);
        }

        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setSales(historyData.sales);
          setRentals(historyData.rentals);
        }
      } catch (error) {
        console.error("Failed to fetch customer data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [customerId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center">
        <p className="text-muted-foreground">Customer not found</p>
        <Link
          href="/dashboard/customers"
          className="mt-4 inline-block text-primary hover:underline"
        >
          Back to customers
        </Link>
      </div>
    );
  }

  const totalSpent =
    sales.reduce((sum, s) => sum + Number(s.finalAmount), 0) +
    rentals.reduce((sum, r) => sum + Number(r.totalAmount), 0);

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/dashboard/customers"
          className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            {customer.name}
          </h1>
          <p className="mt-1 text-muted-foreground">Customer Profile</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Customer Info Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-card-foreground">
                {customer.name}
              </p>
              <p className="text-xs text-muted-foreground">
                Customer since{" "}
                {new Date(customer.createdAt).toLocaleDateString("en-GB")}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-card-foreground">{customer.phone}</span>
            </div>
            {customer.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-card-foreground">{customer.email}</span>
              </div>
            )}
            {(customer.address || customer.city) && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-card-foreground">
                  {[customer.address, customer.city].filter(Boolean).join(", ")}
                </span>
              </div>
            )}
            {customer.dateOfBirth && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-card-foreground">
                  Born{" "}
                  {new Date(customer.dateOfBirth).toLocaleDateString("en-GB")}
                </span>
              </div>
            )}
          </div>

          {customer.notes && (
            <div className="mt-4 rounded-lg bg-muted/50 p-3">
              <p className="text-xs font-medium text-muted-foreground">Notes</p>
              <p className="mt-1 text-sm text-card-foreground">
                {customer.notes}
              </p>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="space-y-4 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Gift className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{customer.loyaltyPoints}</p>
                  <p className="text-xs text-muted-foreground">
                    Loyalty Points
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                  <ShoppingCart className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{sales.length}</p>
                  <p className="text-xs text-muted-foreground">
                    Total Purchases
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                  <Receipt className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    KES {totalSpent.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Spent</p>
                </div>
              </div>
            </div>
          </div>

          {/* Purchase History */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-card-foreground">
              Purchase History
            </h2>
            {sales.length === 0 ? (
              <p className="text-sm text-muted-foreground">No purchases yet.</p>
            ) : (
              <div className="space-y-3">
                {sales.map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{sale.invoiceNo}</p>
                      <p className="text-xs text-muted-foreground">
                        {sale.items.map((item) => item.product.name).join(", ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        KES {Number(sale.finalAmount).toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(sale.createdAt).toLocaleDateString("en-GB")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rental History */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-card-foreground">
              Rental History
            </h2>
            {rentals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No rentals yet.</p>
            ) : (
              <div className="space-y-3">
                {rentals.map((rental) => (
                  <div
                    key={rental.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{rental.invoiceNo}</p>
                      <p className="text-xs text-muted-foreground">
                        {rental.items
                          .map((item) => item.product.name)
                          .join(", ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        KES {Number(rental.totalAmount).toLocaleString()}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          rental.status === "ACTIVE"
                            ? "bg-primary/10 text-primary"
                            : rental.status === "RETURNED"
                              ? "bg-green-500/10 text-green-500"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {rental.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
