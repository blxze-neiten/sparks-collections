"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  BarChart3,
  CreditCard,
  AlertTriangle,
  Calendar,
} from "lucide-react";

interface ReportData {
  summary: {
    today: { amount: number; orders: number };
    week: { amount: number; orders: number };
    month: { amount: number; orders: number };
    total: { amount: number; orders: number };
  };
  salesTrend: { date: string; amount: number; orders: number }[];
  topProducts: {
    productId: string;
    _sum: { quantity: number; total: number };
    product: { name: string; sku: string } | undefined;
  }[];
  paymentMethods: {
    method: string;
    _sum: { amount: number };
    _count: { id: number };
  }[];
  lowStock: {
    id: string;
    name: string;
    sku: string;
    stockQty: number;
  }[];
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("7d");

  useEffect(() => {
    fetchReports();
  }, [range]);

  async function fetchReports() {
    try {
      setLoading(true);
      const res = await fetch(`/api/reports?range=${range}`);
      if (res.ok) {
        const reportData = await res.json();
        setData(reportData);
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setLoading(false);
    }
  }

  const maxAmount =
    data && data.salesTrend.length > 0
      ? Math.max(...data.salesTrend.map((d) => d.amount))
      : 0;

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
        Failed to load reports
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-muted-foreground">
            Business insights and performance metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Today's Sales"
          amount={data.summary.today.amount}
          orders={data.summary.today.orders}
          icon={<DollarSign className="h-5 w-5" />}
          color="bg-blue-500/10 text-blue-500"
        />
        <KpiCard
          title="This Week"
          amount={data.summary.week.amount}
          orders={data.summary.week.orders}
          icon={<TrendingUp className="h-5 w-5" />}
          color="bg-green-500/10 text-green-500"
        />
        <KpiCard
          title="This Month"
          amount={data.summary.month.amount}
          orders={data.summary.month.orders}
          icon={<BarChart3 className="h-5 w-5" />}
          color="bg-purple-500/10 text-purple-500"
        />
        <KpiCard
          title="Total Revenue"
          amount={data.summary.total.amount}
          orders={data.summary.total.orders}
          icon={<ShoppingBag className="h-5 w-5" />}
          color="bg-orange-500/10 text-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sales Trend Chart */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-card-foreground">
              Sales Trend
            </h2>
          </div>
          {data.salesTrend.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No sales data for this period
            </p>
          ) : (
            <div className="space-y-3">
              {data.salesTrend.map((day) => (
                <div key={day.date} className="flex items-center gap-4">
                  <span className="w-24 shrink-0 text-xs text-muted-foreground">
                    {new Date(day.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <div className="flex-1">
                    <div className="h-8 rounded-md bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-md bg-primary transition-all duration-500"
                        style={{
                          width: `${
                            maxAmount > 0 ? (day.amount / maxAmount) * 100 : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="w-32 shrink-0 text-right">
                    <p className="text-sm font-medium">
                      KES {Number(day.amount).toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {day.orders} orders
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Payment Methods */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-card-foreground">
                Payment Methods
              </h2>
            </div>
            {data.paymentMethods.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">
                No payment data available
              </p>
            ) : (
              <div className="space-y-3">
                {data.paymentMethods.map((pm) => (
                  <div
                    key={pm.method}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-primary" />
                      <span className="text-sm text-card-foreground">
                        {pm.method}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        KES {Number(pm._sum.amount).toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {pm._count.id} transactions
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Alerts */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <h2 className="text-lg font-semibold text-card-foreground">
                Low Stock Alert
              </h2>
            </div>
            {data.lowStock.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">
                All products well stocked
              </p>
            ) : (
              <div className="space-y-3">
                {data.lowStock.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-card-foreground">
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

      {/* Top Products */}
      <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-card-foreground">
            Top Selling Products
          </h2>
        </div>
        {data.topProducts.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No sales data yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 font-medium">Rank</th>
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium">SKU</th>
                  <th className="pb-3 text-right font-medium">Units Sold</th>
                  <th className="pb-3 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.topProducts.map((item, index) => (
                  <tr key={item.productId}>
                    <td className="py-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-3 font-medium text-card-foreground">
                      {item.product?.name || "Unknown"}
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {item.product?.sku || "-"}
                    </td>
                    <td className="py-3 text-right font-medium">
                      {item._sum.quantity}
                    </td>
                    <td className="py-3 text-right font-medium text-primary">
                      KES {Number(item._sum.total).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  title,
  amount,
  orders,
  icon,
  color,
}: {
  title: string;
  amount: number;
  orders: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`rounded-lg p-2 ${color}`}>{icon}</div>
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-card-foreground">
          KES {Number(amount).toLocaleString()}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{title}</p>
      </div>
      <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
        <ShoppingBag className="h-3 w-3" />
        {orders} orders
      </div>
    </div>
  );
}
