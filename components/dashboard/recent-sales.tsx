import { Receipt } from "lucide-react";

interface Sale {
  id: string;
  invoiceNo: string;
  customerName: string | null;
  finalAmount: number;
  status: string;
  createdAt: Date;
}

interface RecentSalesProps {
  sales: Sale[];
}

export function RecentSales({ sales }: RecentSalesProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
      <div className="flex items-center gap-2">
        <Receipt className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">Recent Sales</h2>
      </div>
      <div className="mt-4 space-y-3">
        {sales.length === 0 ? (
          <p className="text-sm text-muted-foreground">No sales yet.</p>
        ) : (
          sales.map((sale) => (
            <div
              key={sale.id}
              className="flex items-center justify-between rounded-lg border border-border p-3"
            >
              <div>
                <p className="text-sm font-medium">{sale.invoiceNo}</p>
                <p className="text-xs text-muted-foreground">
                  {sale.customerName || "Walk-in Customer"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground">
                  KES {Number(sale.finalAmount).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(sale.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
