"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Package,
  CalendarDays,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  Plus,
  Receipt,
  User,
  Box,
  ArrowRight,
  Activity,
} from "lucide-react";

interface DashboardData {
  kpi: {
    todayRevenue: number;
    todayOrders: number;
    totalProducts: number;
    activeRentals: number;
    lowStockCount: number;
  };
  recentSales: any[];
  recentRentals: any[];
  recentStockMovements: any[];
  lowStockItems: any[];
  trend: { date: string; amount: number; orders: number }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const dashboardData = await res.json();
        setData(dashboardData);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard:", error);
    } finally {
      setLoading(false);
    }
  }

  const maxAmount =
    data && data.trend.length > 0
      ? Math.max(...data.trend.map((d) => d.amount), 1)
      : 1;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center text-muted-foreground">
        Failed to load dashboard
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Welcome back — here's what's happening at Sparks Collections
        </p>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 flex flex-wrap gap-3">
        <QuickAction
          href="/dashboard/sales/new"
          icon={<Plus className="h-4 w-4" />}
          label="New Sale"
          color="bg-primary text-primary-foreground"
        />
        <QuickAction
          href="/dashboard/rentals/new"
          icon={<CalendarDays className="h-4 w-4" />}
          label="New Rental"
          color="bg-purple-500 text-white"
        />
        <QuickAction
          href="/dashboard/products/new"
          icon={<Package className="h-4 w-4" />}
          label="Add Product"
          color="bg-green-500 text-white"
        />
        <QuickAction
          href="/dashboard/customers/new"
          icon={<User className="h-4 w-4" />}
          label="Add Customer"
          color="bg-orange-500 text-white"
        />
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Today's Revenue"
          value={`KES ${data.kpi.todayRevenue.toLocaleString()}`}
          subtitle={`${data.kpi.todayOrders} orders`}
          icon={<DollarSign className="h-5 w-5" />}
          color="bg-green-500/10 text-green-500"
          href="/dashboard/sales"
        />
        <KpiCard
          title="Total Products"
          value={String(data.kpi.totalProducts)}
          subtitle="Active in inventory"
          icon={<Package className="h-5 w-5" />}
          color="bg-blue-500/10 text-blue-500"
          href="/dashboard/products"
        />
        <KpiCard
          title="Active Rentals"
          value={String(data.kpi.activeRentals)}
          subtitle="Currently out"
          icon={<CalendarDays className="h-5 w-5" />}
          color="bg-purple-500/10 text-purple-500"
          href="/dashboard/rentals"
        />
        <KpiCard
          title="Low Stock Alerts"
          value={String(data.kpi.lowStockCount)}
          subtitle="Items need reordering"
          icon={<AlertTriangle className="h-5 w-5" />}
          color="bg-destructive/10 text-destructive"
          href="/dashboard/inventory"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sales Trend */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-card-foreground">
                Sales Trend — Last 7 Days
              </h2>
            </div>
            <Link
              href="/dashboard/reports"
              className="text-xs font-medium text-primary hover:underline"
            >
              View Reports
            </Link>
          </div>

          <div className="space-y-3">
            {data.trend.map((day) => (
              <div key={day.date} className="flex items-center gap-4">
                <span className="w-24 shrink-0 text-xs text-muted-foreground">
                  {new Date(day.date).toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                  })}
                </span>
                <div className="flex-1">
                  <div className="h-8 rounded-md bg-muted overflow-hidden">
                    <div
                      className="flex h-full items-center justify-end rounded-md bg-primary px-2 text-xs font-medium text-primary-foreground transition-all duration-500"
                      style={{
                        width: `${Math.max(
                          5,
                          (day.amount / maxAmount) * 100,
                        )}%`,
                      }}
                    >
                      {day.amount > 0 &&
                        `KES ${(day.amount / 1000).toFixed(0)}k`}
                    </div>
                  </div>
                </div>
                <div className="w-20 shrink-0 text-right">
                  <p className="text-xs font-medium">{day.orders} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-card-foreground">
              Recent Activity
            </h2>
          </div>

          <div className="space-y-4">
            {[
              ...data.recentSales.map((s) => ({
                type: "sale" as const,
                title: `Sale ${s.invoiceNo}`,
                desc: `${s.customer?.name || "Walk-in"} — KES ${Number(
                  s.finalAmount,
                ).toLocaleString()}`,
                time: s.createdAt,
                icon: <Receipt className="h-4 w-4 text-green-500" />,
              })),
              ...data.recentRentals.map((r) => ({
                type: "rental" as const,
                title: `Rental ${r.invoiceNo}`,
                desc: `${r.customer?.name || "Unknown"} — ${r.status}`,
                time: r.createdAt,
                icon: <CalendarDays className="h-4 w-4 text-purple-500" />,
              })),
              ...data.recentStockMovements.map((sm) => ({
                type: "stock" as const,
                title: `Stock ${sm.type}`,
                desc: `${sm.product.name} (${sm.quantity} units)`,
                time: sm.createdAt,
                icon: <Box className="h-4 w-4 text-blue-500" />,
              })),
            ]
              .sort(
                (a, b) =>
                  new Date(b.time).getTime() - new Date(a.time).getTime(),
              )
              .slice(0, 8)
              .map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0 rounded-full bg-muted p-1.5">
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-card-foreground">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {item.desc}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {new Date(item.time).toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" · "}
                      {new Date(item.time).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Sales */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-card-foreground">
                Recent Sales
              </h2>
            </div>
            <Link
              href="/dashboard/sales"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {data.recentSales.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No sales today
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentSales.map((sale) => (
                <Link
                  key={sale.id}
                  href={`/dashboard/sales/${sale.id}`}
                  className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-card-foreground">
                      {sale.invoiceNo}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {sale.customer?.name || "Walk-in Customer"} ·{" "}
                      {sale.items.length} item
                      {sale.items.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-primary">
                      KES {Number(sale.finalAmount).toLocaleString()}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <h2 className="text-lg font-semibold text-card-foreground">
                Low Stock Alerts
              </h2>
            </div>
            <Link
              href="/dashboard/inventory"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View Inventory <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {data.lowStockItems.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              All products well stocked
            </p>
          ) : (
            <div className="space-y-3">
              {data.lowStockItems.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-card-foreground truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.sku}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                    {product.stockQty} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  subtitle,
  icon,
  color,
  href,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:bg-muted/30"
    >
      <div className="flex items-center justify-between">
        <div className={`rounded-lg p-2 ${color}`}>{icon}</div>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-card-foreground">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{title}</p>
      </div>
      <p className="mt-2 text-xs font-medium text-muted-foreground">
        {subtitle}
      </p>
    </Link>
  );
}

function QuickAction({
  href,
  icon,
  label,
  color,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 ${color}`}
    >
      {icon}
      {label}
    </Link>
  );
}
