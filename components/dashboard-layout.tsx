import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar />
      <main className="pl-64 pt-14">
        <div className="container mx-auto p-8">{children}</div>
      </main>
    </div>
  );
}
