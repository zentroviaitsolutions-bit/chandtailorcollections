"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Package, TrendingUp } from "lucide-react"

export default function OrdersPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    fetchOrders()
  }, [user, router])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const token = user?.id

      const res = await fetch("/api/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      })

      if (res.ok) {
        const { data } = await res.json()
        setOrders(data || [])
      }
    } catch (err) {
      console.error("Error fetching orders:", err)
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  const statusColors = {
    created: "bg-yellow-100 text-yellow-700",
    paid: "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped: "bg-cyan-100 text-cyan-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
    refunded: "bg-gray-100 text-gray-700"
  }

  return (
    <div className="px-6 md:px-16 py-20">
      <h1 className="text-4xl font-bold mb-10 text-[var(--text-primary)]">
        My Orders
      </h1>

      {loading ? (
        <p className="text-[var(--text-secondary)]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-12">
          <Package size={48} className="mx-auto text-[var(--text-secondary)] mb-4 opacity-50" />
          <p className="text-[var(--text-secondary)] mb-4">You haven't placed any orders yet.</p>
          <a href="/collections" className="btn-primary">
            Start Shopping
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const orderDate = new Date(order.created_at)
            const statusColor = statusColors[order.status] || statusColors.created

            return (
              <div
                key={order.id}
                className="p-6 border border-[var(--border-soft)] rounded-xl bg-[var(--bg-header)] overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-6 pb-6 border-b border-[var(--border-soft)]">
                  <div>
                    <p className="text-sm text-[var(--text-secondary)]">Order ID</p>
                    <p className="font-mono font-semibold text-[var(--text-primary)]">
                      {order.id.substring(0, 8).toUpperCase()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-[var(--text-secondary)]">Placed on</p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {orderDate.toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric"
                      })}
                    </p>
                  </div>

                  <div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusColor}`}>
                      {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="mb-6">
                  <h3 className="font-semibold text-[var(--text-primary)] mb-4">Items</h3>
                  <div className="space-y-3">
                    {Array.isArray(order.items) && order.items.length > 0 ? (
                      order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-4 p-3 bg-[var(--bg-header)]/50 rounded-lg"
                        >
                          {item.image && (
                            <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-[var(--text-primary)]">
                              {item.name}
                            </p>
                            <p className="text-sm text-[var(--text-secondary)]">
                              Qty: {item.quantity || 1} × ₹{item.price}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[var(--text-primary)]">
                              ₹{(item.price * (item.quantity || 1)).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-[var(--text-secondary)]">No items in this order</p>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-6 border-t border-[var(--border-soft)]">
                  <div>
                    {order.tracking_number && (
                      <p className="text-sm text-[var(--text-secondary)]">
                        Tracking: <strong>{order.tracking_number}</strong>
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-[var(--text-secondary)]">Total Amount</p>
                    <p className="text-2xl font-bold text-[var(--accent)]">
                      ₹{order.total_amount?.toLocaleString("en-IN") || 0}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
