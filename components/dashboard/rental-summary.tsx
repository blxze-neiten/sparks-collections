import { CalendarDays } from "lucide-react";

interface Rental {
  id: string;
  invoiceNo: string;
  customerName: string;
  endDate: Date;
  status: string;
  totalAmount: number;
}

interface RentalSummaryProps {
  rentals: Rental[];
}

export function RentalSummary({ rentals }: RentalSummaryProps) {
  const activeRentals = rentals.filter((r) => r.status === "ACTIVE");
  const overdueRentals = rentals.filter((r) => {
    if (r.status !== "ACTIVE") return false;
    return new Date(r.endDate) < new Date();
  });

  return (
    <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">Rental Summary</h2>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-primary/10 p-3 text-center">
          <p className="text-2xl font-bold text-primary">
            {activeRentals.length}
          </p>
          <p className="text-xs text-muted-foreground">Active Rentals</p>
        </div>
        <div className="rounded-lg bg-destructive/10 p-3 text-center">
          <p className="text-2xl font-bold text-destructive">
            {overdueRentals.length}
          </p>
          <p className="text-xs text-muted-foreground">Overdue</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {rentals.slice(0, 3).map((rental) => (
          <div
            key={rental.id}
            className="flex items-center justify-between rounded-lg border border-border p-3"
          >
            <div>
              <p className="text-sm font-medium">{rental.invoiceNo}</p>
              <p className="text-xs text-muted-foreground">
                {rental.customerName}
              </p>
            </div>
            <div className="text-right">
              <p
                className={`text-xs font-semibold ${
                  rental.status === "ACTIVE" &&
                  new Date(rental.endDate) < new Date()
                    ? "text-destructive"
                    : "text-primary"
                }`}
              >
                {rental.status === "ACTIVE" &&
                new Date(rental.endDate) < new Date()
                  ? "OVERDUE"
                  : rental.status}
              </p>
              <p className="text-xs text-muted-foreground">
                Due: {new Date(rental.endDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
