"use client";

import { useEffect, useState } from "react";
import { Package, AlertTriangle, CheckCircle, Wrench } from "lucide-react";
import { StockAdjustmentModal } from "@/components/stock-adjustment-modal";

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stockQty: number;
  minStock: number;
  category: { name: string };
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchInventory();
  }, []);

  async function fetchInventory() {
    try {
      const res = await fetch("/api/inventory");
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setLoading(false);
    }
  }

  function getStockStatus(stockQty: number, minStock: number) {
    if (stockQty === 0) {
      return {
        label: "Out of Stock",
        color: "bg-destructive/10 text-destructive",
        icon: AlertTriangle,
      };
    }
    if (stockQty <= minStock) {
      return {
        label: "Low Stock",
        color: "bg-orange-500/10 text-orange-500",
        icon: AlertTriangle,
      };
    }
    return {
      label: "In Stock",
      color: "bg-green-500/10 text-green-500",
      icon: CheckCircle,
    };
  }

  function openAdjustment(product: Product) {
    setSelectedProduct(product);
    setIsModalOpen(true);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const totalProducts = products.length;
  const lowStockCount = products.filter(
    (p) => p.stockQty <= p.minStock && p.stockQty > 0,
  ).length;
  const outOfStockCount = products.filter((p) => p.stockQty === 0).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Inventory
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage stock levels and track product availability
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalProducts}</p>
              <p className="text-xs text-muted-foreground">Total Products</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{lowStockCount}</p>
              <p className="text-xs text-muted-foreground">Low Stock</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{outOfStockCount}</p>
              <p className="text-xs text-muted-foreground">Out of Stock</p>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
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
                  Category
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Stock
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Min Stock
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Status
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    <Package className="mx-auto mb-2 h-8 w-8 opacity-50" />
                    No products found
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const status = getStockStatus(
                    product.stockQty,
                    product.minStock,
                  );
                  const StatusIcon = status.icon;

                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="px-4 py-3 font-medium">{product.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {product.sku}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                          {product.category.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {product.stockQty}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {product.minStock}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.color}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => openAdjustment(product)}
                          className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-card-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                          <Wrench className="h-3 w-3" />
                          Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <StockAdjustmentModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchInventory}
      />
    </div>
  );
}
