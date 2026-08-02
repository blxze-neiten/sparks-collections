"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Package,
  Pencil,
  Building2,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stockQty: number;
  category: { name: string };
}

interface Supplier {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  products: Product[];
}

export default function SupplierDetailPage() {
  const params = useParams();
  const supplierId = params.id as string;

  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSupplier();
  }, [supplierId]);

  async function fetchSupplier() {
    try {
      const res = await fetch(`/api/suppliers/${supplierId}`);
      if (res.ok) {
        const data = await res.json();
        setSupplier(data);
      }
    } catch (error) {
      console.error("Failed to fetch supplier:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="text-center">
        <p className="text-muted-foreground">Supplier not found</p>
        <Link
          href="/dashboard/suppliers"
          className="mt-4 inline-block text-primary hover:underline"
        >
          Back to suppliers
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/dashboard/suppliers"
          className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            {supplier.name}
          </h1>
          <p className="mt-1 text-muted-foreground">Supplier Details</p>
        </div>
        <Link
          href={`/dashboard/suppliers/${supplier.id}/edit`}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium text-card-foreground transition-colors hover:bg-accent"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Contact Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-card-foreground">
              Contact Info
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            {supplier.phone && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0" />
                <span className="text-foreground">{supplier.phone}</span>
              </div>
            )}
            {supplier.email && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="text-foreground">{supplier.email}</span>
              </div>
            )}
            {(supplier.address || supplier.city || supplier.country) && (
              <div className="flex items-start gap-3 text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="text-foreground">
                  {[supplier.address, supplier.city, supplier.country]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Stats Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-card-foreground">
              Products Supplied
            </h2>
          </div>
          <p className="text-3xl font-bold text-primary">
            {supplier.products.length}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Total products from this vendor
          </p>
        </div>
      </div>

      {/* Products Table */}
      <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-card-foreground">
          Products from {supplier.name}
        </h2>

        {supplier.products.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No products from this supplier yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium">SKU</th>
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 text-right font-medium">Price</th>
                  <th className="pb-3 text-right font-medium">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {supplier.products.map((product) => (
                  <tr key={product.id}>
                    <td className="py-3 font-medium text-card-foreground">
                      {product.name}
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {product.sku}
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {product.category.name}
                    </td>
                    <td className="py-3 text-right font-medium">
                      KES {Number(product.price).toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          product.stockQty <= 5
                            ? "bg-destructive/10 text-destructive"
                            : "bg-green-500/10 text-green-500"
                        }`}
                      >
                        {product.stockQty}
                      </span>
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
