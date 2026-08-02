import { AlertTriangle } from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  stockQty: number;
  minStock: number;
}

interface LowStockProps {
  products: Product[];
}

export function LowStock({ products }: LowStockProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-destructive" />
        <h2 className="text-lg font-semibold">Low Stock Alerts</h2>
      </div>
      <div className="mt-4 space-y-3">
        {products.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            All products are well stocked.
          </p>
        ) : (
          products.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between rounded-lg border border-border p-3"
            >
              <div>
                <p className="text-sm font-medium">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  SKU: {product.sku}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-destructive">
                  {product.stockQty} left
                </p>
                <p className="text-xs text-muted-foreground">
                  Min: {product.minStock}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
