"use client"

import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Heart, Sparkles, SlidersHorizontal, Search, X } from "lucide-react"
import { useMemo, useState, useEffect } from "react"
import { useShop } from "@/context/ShopContext"
import supabase from "@/lib/supabaseClient"

export default function CollectionsPage() {
  const { addToCart, toggleWishlist, wishlist } = useShop()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const [animateId, setAnimateId] = useState(null)
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("All")
  const [sortBy, setSortBy] = useState("featured")
  const [quickView, setQuickView] = useState(null)

  useEffect(() => {
    loadProducts()
  }, [])

  async function loadProducts() {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false })

      if (error) throw error

      setProducts(data || [])
    } catch (err) {
      console.error("Failed to load products:", err.message)
    } finally {
      setLoading(false)
    }
  }

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean))
    )
    return ["All", ...cats]
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    let list = products.filter((p) => {
      const matchesQuery =
        !q ||
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.category || "").toLowerCase().includes(q)

      const matchesCategory =
        activeCategory === "All" || p.category === activeCategory

      return matchesQuery && matchesCategory
    })

    if (sortBy === "priceLow")
      list = list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
    if (sortBy === "priceHigh")
      list = list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0))

    return list
  }, [products, query, activeCategory, sortBy])

  const formatINR = (n) =>
    `₹${Number(n || 0).toLocaleString("en-IN")}`

  if (loading) {
    return (
      <div className="py-20 text-center text-[var(--text-secondary)]">
        Loading products...
      </div>
    )
  }

  return (
    <div>
      <motion.section
        className="py-16 md:py-20 px-6 md:px-16 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h1 className="text-4xl md:text-6xl font-bold mb-4 text-[var(--text-primary)] font-playfair">
          New & Premium Collections
        </h1>

        <p className="text-base md:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto font-lora">
          Browse {products.length} premium designs crafted with excellence.
        </p>

        {/* Search */}
        <div className="max-w-3xl mx-auto mt-10">
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
              size={18}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full h-12 pl-11 pr-4 rounded-2xl bg-[var(--bg-header)] border border-[var(--border-soft)]"
            />
          </div>
        </div>
      </motion.section>

      <section className="pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-[var(--text-secondary)]">
              No products found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {filtered.map((product) => {
                const isWishlisted = wishlist.find(
                  (item) => item.id === product.id
                )

                return (
                  <div key={product.id} className="group">
                    <div className="relative rounded-2xl overflow-hidden bg-[var(--bg-header)] border border-[var(--border-soft)] shadow-sm">

                      <Link href={`/product/${product.id}`}>
                        <div className="relative h-[320px]">
                          <Image
                            src={product.image_url || "/image1.webp"}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </Link>

                      <div className="p-5">
                        <h3 className="font-playfair text-base font-bold text-[var(--text-primary)]">
                          {product.name}
                        </h3>

                        <p className="text-[var(--accent)] font-bold text-lg mt-2">
                          {formatINR(product.price)}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}