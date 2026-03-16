"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import { useShop } from "@/context/ShopContext";
import { ShoppingCart, Trash2, ArrowLeft, Heart } from "lucide-react";

function formatINR(n) {
  const num = Number(n || 0);
  return `₹${num.toLocaleString("en-IN")}`;
}

function safeImageSrc(item) {
  // ✅ Fix: never return empty string for Image src
  return (
    item?.image ||
    item?.gallery?.[0] ||
    item?.colors?.[0]?.image ||
    "/placeholder.png"
  );
}

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  const totalValue = useMemo(() => {
    return (wishlist || []).reduce((sum, i) => sum + Number(i?.price || 0), 0);
  }, [wishlist]);

  return (
    <div className="px-5 md:px-16 py-12">
      {/* Top bar */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft size={16} />
              Continue shopping
            </Link>
          </div>

          <h1 className="mt-3 text-3xl md:text-4xl font-extrabold text-[var(--text-primary)]">
            Your Wishlist
          </h1>

          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {wishlist?.length || 0} items saved
          </p>
        </div>

        {/* Summary card */}
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-header)] p-5 w-full md:w-[360px]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--text-secondary)]">Estimated total</p>
            <p className="text-xl font-extrabold text-[var(--accent)]">
              {formatINR(totalValue)}
            </p>
          </div>

          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            *Final price may change after size/color selection.
          </p>

          <Link
            href="/shop"
            className="mt-4 btn-primary w-full justify-center inline-flex"
          >
            Explore more
          </Link>
        </div>
      </div>

      {/* Empty state */}
      {(!wishlist || wishlist.length === 0) && (
        <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-white/40 dark:bg-white/5">
            <Heart className="text-[var(--accent)]" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Your wishlist is empty
          </h2>
          <p className="mt-2 text-[var(--text-secondary)]">
            Save products you love and come back anytime.
          </p>
          <Link href="/shop" className="mt-6 btn-primary inline-flex justify-center">
            Browse products
          </Link>
        </div>
      )}

      {/* Grid */}
      {wishlist?.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            const imgSrc = safeImageSrc(item);

            return (
              <div
                key={item.id}
                className="group overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] shadow-sm hover:shadow-xl transition"
              >
                {/* Image */}
                <Link href={`/product/${item.id}`} className="block">
                  <div className="relative h-56 overflow-hidden">
                    <Image
                      src={imgSrc}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-110 transition duration-700"
                      // ✅ extra safety for Next/Image
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />

                    {/* subtle overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0 opacity-60" />

                    <div className="absolute left-4 bottom-4">
                      <p className="text-white font-semibold line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-white/90 text-sm font-bold">
                        {formatINR(item.price)}
                      </p>
                    </div>
                  </div>
                </Link>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${item.id}`}
                        className="font-bold text-[var(--text-primary)] line-clamp-2 hover:underline"
                      >
                        {item.name}
                      </Link>

                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {item.category || "Premium Collection"}
                      </p>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => toggleWishlist(item)}
                      className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 transition"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>

                  {/* Optional selections */}
                  {(item.selectedSize || item.selectedColor) && (
                    <div className="mt-3 flex flex-wrap gap-2">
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
                  )}

                  {/* CTA */}
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={() => addToCart({ ...item, image: imgSrc })}
                      className="btn-primary flex items-center justify-center gap-2"
                    >
                      <ShoppingCart size={18} />
                      Add to Cart
                    </button>

                    <Link
                      href={`/product/${item.id}`}
                      className="inline-flex items-center justify-center rounded-xl border border-[var(--accent)] text-[var(--accent)] font-semibold px-4 py-3 hover:bg-[var(--accent)] hover:text-white transition"
                    >
                      View details
                    </Link>
                  </div>

                  <p className="mt-4 text-xs text-[var(--text-secondary)]">
                    Tip: Open details to pick size/color before checkout.
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

