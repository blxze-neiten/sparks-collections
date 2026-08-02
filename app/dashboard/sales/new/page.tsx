"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ShoppingCart,
  Minus,
  Receipt,
  User,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stockQty: number;
  category: { name: string };
}

interface Customer {
  id: string;
  name: string;
  phone: string;
}

interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export default function NewSalePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState("");
  const [tax, setTax] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [referenceNo, setReferenceNo] = useState("");
  const [notes, setNotes] = useState("");
  const [productSearch, setProductSearch] = useState("");

  // M-Pesa state
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [mpesaModalOpen, setMpesaModalOpen] = useState(false);
  const [mpesaRequestId, setMpesaRequestId] = useState<string | null>(null);
  const [mpesaPolling, setMpesaPolling] = useState(false);
  const [mpesaPaid, setMpesaPaid] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [productsRes, customersRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/customers"),
        ]);
        if (productsRes.ok) setProducts(await productsRes.json());
        if (customersRes.ok) setCustomers(await customersRes.json());
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  function addToCart(product: Product) {
    if (product.stockQty <= 0) {
      alert("This product is out of stock!");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQty) {
          alert("Not enough stock!");
          return prev;
        }
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          price: Number(product.price),
          quantity: 1,
        },
      ];
    });
  }

  function updateQuantity(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : item;
          }
          return item;
        })
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const discountAmount = parseFloat(discount) || 0;
  const taxAmount = parseFloat(tax) || 0;
  const total = subtotal - discountAmount + taxAmount;

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase()),
  );

  async function handleCheckout() {
    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    if (!session?.user?.id) {
      alert("You must be logged in to make a sale");
      return;
    }

    // If M-Pesa, validate phone and initiate STK push
    if (paymentMethod === "M-PESA") {
      if (!mpesaPhone.match(/^\+?254[0-9]{9}$/)) {
        alert("Please enter a valid M-Pesa phone number (e.g. +254712345678)");
        return;
      }
      await initiateMpesa();
      return;
    }

    // Cash/Card — process immediately
    await completeSale();
  }

  async function initiateMpesa() {
    setSaving(true);
    try {
      const res = await fetch("/api/mpesa/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customerId || null,
          userId: session?.user?.id,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.price,
            total: item.price * item.quantity,
          })),
          discount: discountAmount,
          tax: taxAmount,
          phone: mpesaPhone,
          notes: notes || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMpesaRequestId(data.requestId);
        setMpesaModalOpen(true);
        setMpesaPolling(true);
        startPolling(data.requestId);
      } else {
        const error = await res.json();
        alert(error.error || "Failed to initiate M-Pesa");
      }
    } catch (error) {
      console.error("Failed to initiate M-Pesa:", error);
      alert("Failed to initiate M-Pesa payment");
    } finally {
      setSaving(false);
    }
  }

  function startPolling(requestId: string) {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/mpesa/status/${requestId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.paid) {
            clearInterval(interval);
            setMpesaPolling(false);
            setMpesaPaid(true);
            setTimeout(() => {
              setMpesaModalOpen(false);
              router.push(`/dashboard/sales/${data.saleId}`);
              router.refresh();
            }, 1500);
          }
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 2000); // Poll every 2 seconds

    // Stop polling after 2 minutes
    setTimeout(() => {
      clearInterval(interval);
      setMpesaPolling(false);
    }, 120000);
  }

  async function completeSale() {
    setSaving(true);
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customerId || null,
          userId: session?.user?.id,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.price,
            total: item.price * item.quantity,
          })),
          discount: discountAmount,
          tax: taxAmount,
          paymentMethod,
          referenceNo: referenceNo || null,
          notes: notes || null,
        }),
      });

      if (res.ok) {
        const sale = await res.json();
        router.push(`/dashboard/sales/${sale.id}`);
        router.refresh();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to create sale");
      }
    } catch (error) {
      console.error("Failed to create sale:", error);
      alert("Failed to create sale");
    } finally {
      setSaving(false);
    }
  }

  async function simulateCustomerPaid() {
    if (!mpesaRequestId) return;
    try {
      await fetch("/api/mpesa/simulate-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: mpesaRequestId }),
      });
    } catch (error) {
      console.error("Simulate pay failed:", error);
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
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/dashboard/sales"
          className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            New Sale
          </h1>
          <p className="mt-1 text-muted-foreground">
            Point of Sale - Ring up items and process payment
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Products Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <ShoppingCart className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={product.stockQty <= 0}
                className="rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-colors hover:bg-muted/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-card-foreground">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.sku}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {product.category.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      KES {Number(product.price).toLocaleString()}
                    </p>
                    <p
                      className={`text-xs ${product.stockQty <= 5 ? "text-destructive" : "text-muted-foreground"}`}
                    >
                      Stock: {product.stockQty}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Cart Panel */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-card-foreground">
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)
            </h2>

            {cart.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                <ShoppingCart className="mx-auto mb-2 h-8 w-8 opacity-50" />
                Scan or select products to add to cart
              </p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        KES {item.price.toLocaleString()} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, -1)}
                        className="rounded-md border border-border p-1 text-muted-foreground hover:bg-accent"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, 1)}
                        className="rounded-md border border-border p-1 text-muted-foreground hover:bg-accent"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="ml-2 rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">
                  KES {subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">Discount</span>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-24 rounded-md border border-input bg-background px-2 py-1 text-right text-sm text-foreground outline-none"
                  placeholder="0"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">Tax</span>
                <input
                  type="number"
                  value={tax}
                  onChange={(e) => setTax(e.target.value)}
                  className="w-24 rounded-md border border-input bg-background px-2 py-1 text-right text-sm text-foreground outline-none"
                  placeholder="0"
                />
              </div>
              <div className="border-t border-border pt-2">
                <div className="flex justify-between">
                  <span className="text-lg font-bold text-card-foreground">
                    Total
                  </span>
                  <span className="text-xl font-bold text-primary">
                    KES {total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer & Payment */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-card-foreground">
                Customer (optional)
              </label>
              <select
                value={customerId}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  setCustomerId(selectedId);
                  // Auto-fill M-Pesa phone when customer is selected
                  const selectedCustomer = customers.find(
                    (c) => c.id === selectedId,
                  );
                  if (selectedCustomer?.phone) {
                    let phone = selectedCustomer.phone.replace(/\s/g, "");
                    if (phone.startsWith("07") || phone.startsWith("01")) {
                      phone = "+254" + phone.substring(1);
                    } else if (phone.startsWith("7") || phone.startsWith("1")) {
                      phone = "+254" + phone;
                    } else if (phone.startsWith("0")) {
                      phone = "+254" + phone.substring(1);
                    }
                    setMpesaPhone(phone);
                  } else {
                    setMpesaPhone("");
                  }
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
              >
                <option value="">Walk-in Customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-card-foreground">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CASH")}
                  className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-xs transition-colors ${
                    paymentMethod === "CASH"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <Banknote className="h-5 w-5" />
                  Cash
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("M-PESA")}
                  className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-xs transition-colors ${
                    paymentMethod === "M-PESA"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <Smartphone className="h-5 w-5" />
                  M-Pesa
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CARD")}
                  className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-xs transition-colors ${
                    paymentMethod === "CARD"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                  Card
                </button>
              </div>
            </div>

            {paymentMethod === "M-PESA" && (
              <div>
                <label className="mb-1 block text-sm font-medium text-card-foreground">
                  M-Pesa Phone Number
                </label>
                <input
                  type="tel"
                  value={mpesaPhone}
                  onChange={(e) => setMpesaPhone(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
                  placeholder="+254712345678"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Customer will receive STK push on this number
                </p>
              </div>
            )}

            {paymentMethod === "CASH" && (
              <div>
                <label className="mb-1 block text-sm font-medium text-card-foreground">
                  Reference (optional)
                </label>
                <input
                  type="text"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
                  placeholder="e.g. Receipt #123"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-card-foreground">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring transition-all focus:ring-2"
                placeholder="Any notes..."
              />
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={saving || cart.length === 0}
            className="w-full rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {saving
              ? "Processing..."
              : `Complete Sale - KES ${total.toLocaleString()}`}
          </button>
        </div>
      </div>

      {/* M-Pesa Payment Modal */}
      {mpesaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="text-center">
              {mpesaPaid ? (
                <>
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground">
                    Payment Received!
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    M-Pesa payment confirmed. Generating receipt...
                  </p>
                </>
              ) : (
                <>
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <Smartphone className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground">
                    Waiting for M-Pesa Payment
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    STK Push sent to {mpesaPhone}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Ask customer to check their phone and enter M-Pesa PIN
                  </p>

                  <div className="mt-6 flex justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Polling for confirmation...
                  </p>

                  {/* Demo-only: Simulate customer paying */}
                  <button
                    onClick={simulateCustomerPaid}
                    className="mt-4 rounded-md border border-dashed border-border px-4 py-2 text-xs text-muted-foreground hover:bg-accent"
                  >
                    🧪 Simulate Customer Paid (Demo)
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
