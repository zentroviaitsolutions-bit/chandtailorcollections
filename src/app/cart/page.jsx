"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/context/ShopContext";
import { ArrowLeft, Trash2, ShieldCheck, Truck, Tag } from "lucide-react";

function formatINR(n) {
  const num = Number(n || 0);
  return `₹${num.toLocaleString("en-IN")}`;
}

function safeImageSrc(item) {
  // ✅ NEVER return "" for src
  return (
    item?.image ||
    item?.gallery?.[0] ||
    item?.colors?.[0]?.image ||
    "/placeholder.png"
  );
}

export default function CartPage() {
  const { cart, removeFromCart } = useShop();
  const router = useRouter();

  const subtotal = useMemo(() => {
    return (cart || []).reduce(
      (sum, item) => sum + Number(item?.price || 0) * Number(item?.quantity || 1),
      0
    );
  }, [cart]);

  const shipping = subtotal > 7999 ? 0 : 149; // premium feel (free above threshold)
  const discount = subtotal > 14999 ? 499 : 0; // demo offer
  const total = Math.max(0, subtotal + shipping - discount);

  return (
    <div className="px-5 md:px-16 py-12">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={16} />
            Continue shopping
          </Link>

          <h1 className="mt-3 text-3xl md:text-4xl font-extrabold text-[var(--text-primary)]">
            Your Cart
          </h1>

          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {cart?.length || 0} items
          </p>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-header)] px-4 py-2 text-sm">
            <ShieldCheck size={16} className="text-[var(--accent)]" />
            <span className="text-[var(--text-secondary)]">Secure checkout</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-header)] px-4 py-2 text-sm">
            <Truck size={16} className="text-[var(--accent)]" />
            <span className="text-[var(--text-secondary)]">Fast delivery</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-header)] px-4 py-2 text-sm">
            <Tag size={16} className="text-[var(--accent)]" />
            <span className="text-[var(--text-secondary)]">Premium offers</span>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {(!cart || cart.length === 0) && (
        <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] p-10 text-center">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Your cart is empty
          </h2>
          <p className="mt-2 text-[var(--text-secondary)]">
            Add some premium pieces to proceed.
          </p>
          <Link href="/shop" className="mt-6 btn-primary inline-flex justify-center">
            Browse products
          </Link>
        </div>
      )}

      {/* Cart layout */}
      {cart?.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Items */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] overflow-hidden">
              <div className="p-5 border-b border-[var(--border-soft)]">
                <p className="font-bold text-[var(--text-primary)]">
                  Cart items
                </p>
              </div>

              <div className="divide-y divide-[var(--border-soft)]">
                {cart.map((item) => {
                  const imgSrc = safeImageSrc(item);
                  const qty = Number(item?.quantity || 1);
                  const price = Number(item?.price || 0);

                  return (
                    <div key={`${item.id}-${item.selectedSize || ""}-${item.selectedColor || ""}`} className="p-5">
                      <div className="flex gap-4">
                        {/* Image */}
                        <Link
                          href={`/product/${item.id}`}
                          className="relative w-24 h-24 shrink-0 rounded-2xl overflow-hidden border border-[var(--border-soft)] bg-white/40 dark:bg-white/5"
                        >
                          <Image
                            src={imgSrc}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        </Link>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <Link
                                href={`/product/${item.id}`}
                                className="font-bold text-[var(--text-primary)] hover:underline line-clamp-2"
                              >
                                {item.name}
                              </Link>

                              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                {formatINR(price)}
                              </p>

                              {/* selections */}
                              <div className="mt-2 flex flex-wrap gap-2">
                                {item.selectedSize && (
                                  <span className="text-xs px-3 py-1 rounded-full border border-[var(--border-soft)] bg-white/40 dark:bg-white/5">
                                    Size: <b>{item.selectedSize}</b>
                                  </span>
                                )}
                                {item.selectedColor && (
                                  <span className="text-xs px-3 py-1 rounded-full border border-[var(--border-soft)] bg-white/40 dark:bg-white/5">
                                    Color: <b>{item.selectedColor}</b>
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Remove */}
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 transition"
                              title="Remove item"
                            >
                              <Trash2 size={16} />
                              Remove
                            </button>
                          </div>

                          {/* qty + line total */}
                          <div className="mt-4 flex items-center justify-between gap-3">
                            <p className="text-sm text-[var(--text-secondary)]">
                              Qty: <b className="text-[var(--text-primary)]">{qty}</b>
                            </p>

                            <p className="font-extrabold text-[var(--accent)]">
                              {formatINR(price * qty)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Summary (Amazon-style right box) */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] p-6">
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Subtotal</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {formatINR(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Shipping</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {shipping === 0 ? "FREE" : formatINR(shipping)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Discount</span>
                  <span className="font-semibold text-emerald-600">
                    {discount ? `- ${formatINR(discount)}` : formatINR(0)}
                  </span>
                </div>

                <div className="h-px bg-[var(--border-soft)] my-2" />

                <div className="flex justify-between text-base">
                  <span className="font-bold text-[var(--text-primary)]">Total</span>
                  <span className="font-extrabold text-[var(--accent)]">
                    {formatINR(total)}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)]">
                  Free shipping on orders above ₹7,999
                </p>
              </div>

              <button
                onClick={() => router.push("/checkout")}
                className="mt-6 btn-primary w-full justify-center"
              >
                Proceed to Payment
              </button>

              <p className="mt-3 text-xs text-[var(--text-secondary)]">
                By placing the order, you agree to our terms and return policy.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
