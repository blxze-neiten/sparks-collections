"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Building2 } from "lucide-react";

interface Supplier {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
}

export default function EditSupplierPage() {
  const params = useParams();
  const router = useRouter();
  const supplierId = params.id as string;

  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supplier) return;
    if (!supplier.name.trim()) {
      alert("Supplier name is required");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/suppliers/${supplierId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplier),
      });

      if (res.ok) {
        router.push(`/dashboard/suppliers/${supplierId}`);
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update supplier");
      }
    } catch (error) {
      alert("Failed to update supplier");
    } finally {
      setSaving(false);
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
          href={`/dashboard/suppliers/${supplierId}`}
          className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Edit Supplier
          </h1>
          <p className="mt-1 text-muted-foreground">
            Update vendor information
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-card-foreground">
              {supplier.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              Edit supplier details below
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-card-foreground">
              Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={supplier.name}
              onChange={(e) =>
                setSupplier({ ...supplier, name: e.target.value })
              }
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-card-foreground">
                Email
              </label>
              <input
                type="email"
                value={supplier.email || ""}
                onChange={(e) =>
                  setSupplier({ ...supplier, email: e.target.value })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-card-foreground">
                Phone
              </label>
              <input
                type="tel"
                value={supplier.phone || ""}
                onChange={(e) =>
                  setSupplier({ ...supplier, phone: e.target.value })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-card-foreground">
              Address
            </label>
            <input
              type="text"
              value={supplier.address || ""}
              onChange={(e) =>
                setSupplier({ ...supplier, address: e.target.value })
              }
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-card-foreground">
                City
              </label>
              <input
                type="text"
                value={supplier.city || ""}
                onChange={(e) =>
                  setSupplier({ ...supplier, city: e.target.value })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-card-foreground">
                Country
              </label>
              <input
                type="text"
                value={supplier.country || ""}
                onChange={(e) =>
                  setSupplier({ ...supplier, country: e.target.value })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Link
            href={`/dashboard/suppliers/${supplierId}`}
            className="rounded-md border border-border px-4 py-2.5 text-sm font-medium text-card-foreground transition-colors hover:bg-accent"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Update Supplier"}
          </button>
        </div>
      </form>
    </div>
  );
}
