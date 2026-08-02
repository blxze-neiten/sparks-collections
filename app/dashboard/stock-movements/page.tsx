"use client";

import { useEffect, useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Wrench,
  AlertTriangle,
  History,
} from "lucide-react";

interface Movement {
  id: string;
  type: string;
  quantity: number;
  reason: string | null;
  createdAt: string;
  product: {
    name: string;
    sku: string;
  };
}

export default function StockMovementsPage() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMovements();
  }, []);

  async function fetchMovements() {
    try {
      const res = await fetch("/api/stock-movements");
      const data = await res.json();
      setMovements(data);
    } catch (error) {
      console.error("Failed to fetch stock movements:", error);
    } finally {
      setLoading(false);
    }
  }

  function getTypeConfig(type: string) {
    switch (type) {
      case "IN":
        return {
          label: "Stock In",
          icon: ArrowUp,
          color: "text-green-500 bg-green-500/10",
          borderColor: "border-green-500/20",
        };
      case "OUT":
        return {
          label: "Stock Out",
          icon: ArrowDown,
          color: "text-orange-500 bg-orange-500/10",
          borderColor: "border-orange-500/20",
        };
      case "ADJUSTMENT":
        return {
          label: "Adjustment",
          icon: Wrench,
          color: "text-blue-500 bg-blue-500/10",
          borderColor: "border-blue-500/20",
        };
      case "DAMAGED":
        return {
          label: "Damaged",
          icon: AlertTriangle,
          color: "text-destructive bg-destructive/10",
          borderColor: "border-destructive/20",
        };
      default:
        return {
          label: type,
          icon: History,
          color: "text-muted-foreground bg-muted",
          borderColor: "border-border",
        };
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Stock Movements
        </h1>
        <p className="mt-1 text-muted-foreground">
          Complete history of all stock changes
        </p>
      </div>

      <div className="space-y-3">
        {movements.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
            <History className="mx-auto mb-2 h-8 w-8 opacity-50" />
            No stock movements recorded yet
          </div>
        ) : (
          movements.map((movement) => {
            const config = getTypeConfig(movement.type);
            const Icon = config.icon;

            return (
              <div
                key={movement.id}
                className={`flex items-center gap-4 rounded-xl border ${config.borderColor} bg-card p-4 shadow-sm`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${config.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-card-foreground">
                      {movement.product.name}
                    </span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                      {movement.product.sku}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                    <span
                      className={`font-medium ${config.color.split(" ")[0]}`}
                    >
                      {config.label}: {movement.quantity} units
                    </span>
                    {movement.reason && <span>Reason: {movement.reason}</span>}
                    <span>
                      {new Date(movement.createdAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
