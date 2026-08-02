"use client";

import { useState } from "react";
import { X, ArrowUp, ArrowDown, Wrench, AlertTriangle } from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  stockQty: number;
}

interface StockAdjustmentModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const movementTypes = [
  { value: "IN", label: "Stock In", icon: ArrowUp, color: "text-green-500" },
  {
    value: "OUT",
    label: "Stock Out",
    icon: ArrowDown,
    color: "text-orange-500",
  },
  {
    value: "ADJUSTMENT",
    label: "Adjustment",
    icon: Wrench,
    color: "text-blue-500",
  },
  {
    value: "DAMAGED",
    label: "Damaged",
    icon: AlertTriangle,
    color: "text-destructive",
  },
];

export function StockAdjustmentModal({
  product,
  isOpen,
  onClose,
  onSuccess,
}: StockAdjustmentModalProps) {
  const [type, setType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen || !product) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quantity || parseInt(quantity) <= 0) {
      alert("Please enter a valid quantity");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/stock-movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          type,
          quantity: parseInt(quantity),
          reason: reason || null,
        }),
      });

      if (res.ok) {
        setQuantity("");
        setReason("");
        setType("IN");
        onSuccess();
        onClose();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to record stock movement");
      }
    } catch (error) {
      console.error("Failed to record stock movement:", error);
      alert("Failed to record stock movement");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-card-foreground">
            Adjust Stock: {product.name}
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-sm text-muted-foreground">
          Current stock:{" "}
          <span className="font-bold text-foreground">{product.stockQty}</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-card-foreground">
              Movement Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {movementTypes.map((mt) => {
                const Icon = mt.icon;
                return (
                  <button
                    key={mt.value}
                    type="button"
                    onClick={() => setType(mt.value)}
                    className={`flex items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${
                      type === mt.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${mt.color}`} />
                    {mt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-card-foreground">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
              placeholder="Enter quantity"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-card-foreground">
              Reason (optional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
              placeholder="e.g. New shipment arrived"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Record Movement"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-border px-4 py-2.5 text-sm font-medium text-card-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
