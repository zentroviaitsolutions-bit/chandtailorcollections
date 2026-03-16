"use client"

import Link from "next/link"
import { useEffect, useMemo, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"

// ✅ USE YOUR EXISTING SUPABASE FILE
import supabase from "@/lib/supabaseClient"

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts"

import {
  DollarSign,
  Package,
  Users,
  Database,
  BarChart3,
  Settings,
  Search,
  Download,
  Plus,
  Eye,
  X,
  CalendarDays,
  Filter,
  Bell,
  RefreshCcw,
  ClipboardList,
  BadgeIndianRupee,
  Truck,
  CheckCircle2,
  Shirt,
  MessageCircle,
  FileText,
  Wand2,
  ChevronRight,
  ShieldAlert,
  LogIn,
  LogOut,
} from "lucide-react"

/* -----------------------------
  Demo stats/charts (connect later)
------------------------------ */
const stats = [
  {
    key: "revenue",
    title: "Total Revenue",
    value: "₹12,45,000",
    change: "+23%",
    icon: DollarSign,
    bg: "bg-emerald-500/15",
    iconColor: "text-emerald-400",
    spark: [38, 42, 45, 50, 58, 62, 61, 64, 71, 78, 84, 86],
  },
  {
    key: "orders",
    title: "Total Orders",
    value: "342",
    change: "+18%",
    icon: Package,
    bg: "bg-blue-500/15",
    iconColor: "text-blue-400",
    spark: [12, 16, 15, 18, 21, 20, 23, 25, 27, 30, 31, 32],
  },
  {
    key: "customers",
    title: "Customers",
    value: "1,234",
    change: "+12%",
    icon: Users,
    bg: "bg-violet-500/15",
    iconColor: "text-violet-400",
    spark: [90, 92, 95, 98, 102, 105, 110, 114, 118, 121, 123, 124],
  },
  {
    key: "products",
    title: "Products",
    value: "156",
    change: "+5%",
    icon: Database,
    bg: "bg-orange-500/15",
    iconColor: "text-orange-400",
    spark: [120, 121, 121, 123, 124, 125, 128, 131, 134, 140, 148, 156],
  },
]

const sales = [
  { name: "Jan", value: 45000 },
  { name: "Feb", value: 52000 },
  { name: "Mar", value: 61000 },
  { name: "Apr", value: 58000 },
  { name: "May", value: 71000 },
  { name: "Jun", value: 86000 },
]

const categories = [
  { name: "Sherwani", value: 44, color: "#8B5CF6" },
  { name: "Coat Pant", value: 29, color: "#3B82F6" },
  { name: "Kurta", value: 17, color: "#10B981" },
  { name: "Shirts", value: 10, color: "#F59E0B" },
]

/* -----------------------------
  Helpers
------------------------------ */
function GlassCard({ children, className = "" }) {
  return (
    <div
      className={[
        "rounded-[18px] border",
        "bg-[color:var(--bg-header)]/30 dark:bg-[color:var(--bg-header)]/45",
        "border-[color:var(--border-soft)]",
        "backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.25)]",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  )
}

function Pill({ children, className = "" }) {
  return (
    <div
      className={[
        "inline-flex items-center gap-2 px-4 py-2 rounded-full border",
        "bg-white/10 dark:bg-white/5",
        "border-[color:var(--border-soft)]",
        "text-[color:var(--text-primary)]/85",
        "hover:bg-white/15 transition",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  )
}

function StatusPill({ status }) {
  const map = {
    Processing: "bg-blue-500/15 text-blue-300 border-blue-500/20",
    Completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
    Tailoring: "bg-orange-500/15 text-orange-300 border-orange-500/20",
    Shipped: "bg-violet-500/15 text-violet-300 border-violet-500/20",
  }
  const cls = map[status] || "bg-white/10 text-white/70 border-white/10"
  return (
    <span className={`inline-flex items-center px-4 py-1.5 rounded-full border text-sm ${cls}`}>
      {status || "—"}
    </span>
  )
}

function readCssVars() {
  if (typeof window === "undefined") {
    return {
      textPrimary: "#ffffff",
      textSecondary: "rgba(255,255,255,0.65)",
      borderSoft: "rgba(255,255,255,0.10)",
      bgHeader: "rgba(8, 12, 24, 0.92)",
    }
  }
  const cs = getComputedStyle(document.documentElement)
  const textPrimary = cs.getPropertyValue("--text-primary").trim() || "#ffffff"
  const textSecondary = cs.getPropertyValue("--text-secondary").trim() || "rgba(255,255,255,0.65)"
  const borderSoft = cs.getPropertyValue("--border-soft").trim() || "rgba(255,255,255,0.10)"
  const bgHeader = cs.getPropertyValue("--bg-header").trim() || "rgba(8, 12, 24, 0.92)"
  return { textPrimary, textSecondary, borderSoft, bgHeader }
}

function formatINR(n) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(n || 0))
  } catch {
    return `₹${n}`
  }
}

function formatMoney(n) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(n || 0))
  } catch {
    return `₹${n}`
  }
}

function cx(...classes) {
  return classes.filter(Boolean).join(" ")
}

function toISODateLike(v) {
  if (!v) return ""
  try {
    const d = new Date(v)
    if (Number.isNaN(d.getTime())) return String(v)
    return d.toISOString().slice(0, 10)
  } catch {
    return String(v)
  }
}

/**
 * ✅ Normalize DB row -> UI fields
 * Adjust mapping if your columns differ (but this is safe fallback)
 */
function normalizeOrder(row) {
  return {
    id: row?.id ?? row?.order_no ?? row?.order_id ?? "—",
    customer: row?.customer ?? row?.customer_name ?? row?.full_name ?? "—",
    phone: row?.phone ?? row?.customer_phone ?? "—",
    product: row?.product ?? row?.product_name ?? row?.title ?? "—",
    amount: row?.amount ?? row?.total_amount ?? row?.total ?? 0,
    status: row?.status ?? "Processing",
    date: row?.date ?? toISODateLike(row?.created_at) ?? "",
    address: row?.address ?? row?.shipping_address ?? "—",
    payment: row?.payment ?? row?.payment_method ?? "—",
    notes: row?.notes ?? row?.note ?? "—",
    _raw: row,
  }
}

/* -----------------------------
  Protection UI
------------------------------ */
function FullscreenShell({ children }) {
  return <main className="mx-auto max-w-[1400px] px-6 py-10 min-h-screen overflow-x-hidden">{children}</main>
}

function LoadingScreen() {
  return (
    <FullscreenShell>
      <GlassCard className="p-8">
        <div className="text-2xl font-semibold text-[color:var(--text-primary)]">Loading admin…</div>
        <div className="mt-2 text-sm text-[color:var(--text-secondary)]">
          Checking your session and permissions.
        </div>
        <div className="mt-6 h-10 w-40 rounded-full bg-white/10 animate-pulse" />
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/10 border border-white/10 animate-pulse" />
          ))}
        </div>
      </GlassCard>
    </FullscreenShell>
  )
}

function NotAuthorized({ onGoLogin }) {
  return (
    <FullscreenShell>
      <GlassCard className="p-8">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-red-500/15 grid place-items-center border border-red-500/20">
            <ShieldAlert className="h-6 w-6 text-red-300" />
          </div>
          <div className="flex-1">
            <div className="text-2xl font-semibold text-[color:var(--text-primary)]">Access denied</div>
            <div className="mt-1 text-sm text-[color:var(--text-secondary)]">This page is only for admins.</div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onGoLogin}
                className="px-5 py-3 rounded-full border bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 border-white/10 text-white flex items-center gap-2"
              >
                <LogIn className="h-5 w-5" />
                Go to Login
              </button>
              <Link
                href="/"
                className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </GlassCard>
    </FullscreenShell>
  )
}

/* -----------------------------
  Page
------------------------------ */
export default function AdminDashboard() {
  const router = useRouter()
  const { user, role, loading, signOut } = useAuth()

  // ✅ FULL PROTECTION (client-side)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.replace("/login")
      return
    }

    if (role !== "admin") {
      setBlocked(true)
      router.replace("/")
      return
    }

    setBlocked(false)
  }, [user, role, loading, router])

  // theme-aware chart colors
  const [vars, setVars] = useState({
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.65)",
    borderSoft: "rgba(255,255,255,0.10)",
    bgHeader: "rgba(8, 12, 24, 0.92)",
  })

  useEffect(() => {
    const update = () => setVars(readCssVars())
    update()
    window.addEventListener("themechange", update)
    return () => window.removeEventListener("themechange", update)
  }, [])

  const axisTick = useMemo(() => ({ fill: vars.textSecondary }), [vars.textSecondary])
  const gridStroke = useMemo(
    () => (vars.borderSoft.includes("rgba") ? vars.borderSoft : "rgba(255,255,255,0.12)"),
    [vars.borderSoft]
  )
  const tooltipStyle = useMemo(
    () => ({
      background: vars.bgHeader,
      border: `1px solid ${gridStroke}`,
      borderRadius: 12,
      color: vars.textPrimary,
    }),
    [vars.bgHeader, vars.textPrimary, gridStroke]
  )

  // filters
  const [dateRange, setDateRange] = useState("7d")
  const [statusFilter, setStatusFilter] = useState("All")
  const [query, setQuery] = useState("")

  // orders
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState("")
  const [selected, setSelected] = useState(null)

  // ui
  const [toast, setToast] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)

  const showToast = (message, tone = "default") => {
    setToast({ message, tone })
    window.clearTimeout(showToast._t)
    showToast._t = window.setTimeout(() => setToast(null), 2200)
  }

  // ✅ Load orders from Supabase
  const loadOrders = useCallback(async () => {
    try {
      setOrdersError("")
      setOrdersLoading(true)

      // try order by created_at; if column not exists, Supabase returns error
      const { data, error } = await supabase.from("orders").select("*").order("created_at", {
        ascending: false,
      })

      if (error) {
        // fallback: order by id
        const fallback = await supabase.from("orders").select("*").order("id", { ascending: false })
        if (fallback.error) {
          setOrdersError(fallback.error.message)
          showToast(fallback.error.message, "warning")
          return
        }
        setOrders((fallback.data || []).map(normalizeOrder))
        return
      }

      setOrders((data || []).map(normalizeOrder))
    } catch (e) {
      setOrdersError(e?.message || "Failed to load orders")
      showToast(e?.message || "Failed to load orders", "warning")
    } finally {
      setOrdersLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!loading && user && role === "admin" && !blocked) {
      loadOrders()
    }
  }, [loading, user, role, blocked, loadOrders])

  // ✅ Realtime updates (optional)
  useEffect(() => {
    if (!user || role !== "admin") return

    const ch = supabase
      .channel("orders-admin")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        loadOrders()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
    }
  }, [user, role, loadOrders])

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase()

    return orders.filter((o) => {
      const matchesStatus = statusFilter === "All" ? true : o.status === statusFilter
      const matchesQuery =
        !q ||
        String(o.id).toLowerCase().includes(q) ||
        String(o.customer).toLowerCase().includes(q) ||
        String(o.product).toLowerCase().includes(q)

      // dateRange filter not applied (add once your date columns confirmed)
      return matchesStatus && matchesQuery
    })
  }, [orders, statusFilter, query, dateRange])

  const kpiSummary = useMemo(() => {
    const totalOrders = orders.length
    const processing = orders.filter((o) => o.status === "Processing").length
    const completed = orders.filter((o) => o.status === "Completed").length
    const shipped = orders.filter((o) => o.status === "Shipped").length
    const tailoring = orders.filter((o) => o.status === "Tailoring").length
    const totalRevenue = orders.reduce((acc, o) => acc + (Number(o.amount) || 0), 0)
    return { totalOrders, processing, completed, shipped, tailoring, totalRevenue }
  }, [orders])

  const handleLogout = async () => {
    try {
      setLogoutLoading(true)

      if (typeof signOut !== "function") {
        showToast("signOut not connected in AuthContext", "warning")
        return
      }

      await signOut()
      showToast("Logged out", "success")
      router.replace("/login")
    } catch (e) {
      showToast(e?.message || "Logout failed", "warning")
    } finally {
      setLogoutLoading(false)
    }
  }

  // ✅ Update status in DB + update UI
  const onChangeOrderStatus = async (id, nextStatus) => {
    try {
      // optimistic UI
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)))
      if (selected?.id === id) setSelected((prev) => ({ ...prev, status: nextStatus }))

      const { error } = await supabase.from("orders").update({ status: nextStatus }).eq("id", id)
      if (error) {
        showToast(error.message, "warning")
        // reload from DB to restore correct state
        await loadOrders()
        return
      }

      showToast(`Order ${id} → ${nextStatus}`, "success")
    } catch (e) {
      showToast(e?.message || "Update failed", "warning")
      await loadOrders()
    }
  }

  // ✅ Open drawer + load order_items + payments (if tables/columns match)
  const openOrder = async (o) => {
    setSelected(o)

    try {
      const itemsRes = await supabase.from("order_items").select("*").eq("order_id", o.id)
      const payRes = await supabase.from("payments").select("*").eq("order_id", o.id).maybeSingle()

      setSelected((prev) => ({
        ...prev,
        items: itemsRes?.data || [],
        paymentRow: payRes?.data || null,
      }))
    } catch (e) {
      console.warn("Drawer load error:", e)
    }
  }

  const exportCSV = () => {
    const rows = [
      ["Order ID", "Customer", "Product", "Amount", "Status", "Date"].join(","),
      ...filteredOrders.map((o) =>
        [o.id, o.customer, o.product, formatMoney(o.amount), o.status, o.date].join(",")
      ),
    ]
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `orders_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    showToast("CSV exported", "success")
  }

  const refreshDemo = async () => {
    setIsRefreshing(true)
    showToast("Refreshing…", "info")
    await loadOrders()
    setIsRefreshing(false)
    showToast("Updated", "success")
  }

  const renderPieLabel = (props) => {
    const { cx: pieCx, cy, midAngle, outerRadius, name, value } = props
    const RAD = Math.PI / 180
    const r = outerRadius + 18
    const x = pieCx + r * Math.cos(-midAngle * RAD)
    const y = cy + r * Math.sin(-midAngle * RAD)
    return (
      <text
        x={x}
        y={y}
        fill={vars.textPrimary}
        fontSize={12}
        textAnchor={x > pieCx ? "start" : "end"}
        dominantBaseline="central"
      >
        {`${name} ${value}%`}
      </text>
    )
  }

  const quickActions = useMemo(
    () => [
      {
        title: "Add Product",
        desc: "Create a new item",
        icon: Plus,
        href: "/admin/products",
        tone: "from-violet-600 via-blue-600 to-cyan-500",
      },
      {
        title: "Pending Orders",
        desc: "Processing + Tailoring",
        icon: ClipboardList,
        onClick: () => {
          setStatusFilter("Processing")
          setQuickOpen(false)
          showToast("Filter: Processing", "info")
        },
      },
      {
        title: "Mark Selected Shipped",
        desc: "Update drawer order",
        icon: Truck,
        onClick: () => {
          if (!selected) return showToast("Open an order first", "warning")
          onChangeOrderStatus(selected.id, "Shipped")
          setQuickOpen(false)
        },
      },
      {
        title: "Mark Selected Completed",
        desc: "Finish order",
        icon: CheckCircle2,
        onClick: () => {
          if (!selected) return showToast("Open an order first", "warning")
          onChangeOrderStatus(selected.id, "Completed")
          setQuickOpen(false)
        },
      },
      {
        title: "Message Customer",
        desc: "WhatsApp (demo)",
        icon: MessageCircle,
        onClick: () => {
          if (!selected) return showToast("Open an order first", "warning")
          showToast("Connect WhatsApp API here", "info")
          setQuickOpen(false)
        },
      },
      {
        title: "Generate Invoice",
        desc: "PDF (demo)",
        icon: FileText,
        onClick: () => {
          if (!selected) return showToast("Open an order first", "warning")
          showToast("Connect invoice generator here", "info")
          setQuickOpen(false)
        },
      },
      {
        title: "Smart Suggestions",
        desc: "AI notes (demo)",
        icon: Wand2,
        onClick: () => {
          showToast("AI: Suggest best sellers & stock alerts", "info")
          setQuickOpen(false)
        },
      },
      {
        title: "Settings",
        desc: "Roles / Payments",
        icon: Settings,
        href: "/admin/settings",
      },
      {
        title: "Logout",
        desc: "End admin session",
        icon: LogOut,
        onClick: async () => {
          setQuickOpen(false)
          await handleLogout()
        },
      },
    ],
    [selected]
  )

  if (loading) return <LoadingScreen />
  if (!user || blocked || role !== "admin") {
    return <NotAuthorized onGoLogin={() => router.replace("/login")} />
  }

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-10 min-h-screen overflow-x-hidden">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60]">
          <div
            className={cx(
              "px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.35)]",
              "bg-[color:var(--bg-header)]/70 border-white/10 text-[color:var(--text-primary)]"
            )}
          >
            <div className="text-sm font-semibold">{toast.message}</div>
          </div>
        </div>
      )}

      {/* Header row */}
      <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-sm text-[color:var(--text-secondary)]">
            <span className="opacity-70">Admin</span>
            <span className="opacity-40">/</span>
            <span className="text-[color:var(--text-primary)]">Dashboard</span>
          </div>

          <h1 className="mt-2 text-5xl font-bold tracking-tight font-playfair text-[color:var(--text-primary)]">
            Admin Dashboard
          </h1>
          <p className="mt-3 text-[color:var(--text-secondary)]">
            Quick actions, exports, charts, and order management — premium admin experience.
          </p>

          {/* mini KPIs */}
          <div className="mt-5 flex flex-wrap gap-2">
            <Pill className="whitespace-nowrap">
              <BadgeIndianRupee className="h-4 w-4 opacity-80" />
              <span className="text-sm">
                Revenue: <span className="font-semibold">{formatMoney(kpiSummary.totalRevenue)}</span>
              </span>
            </Pill>
            <Pill className="whitespace-nowrap">
              <ClipboardList className="h-4 w-4 opacity-80" />
              <span className="text-sm">
                Orders: <span className="font-semibold">{kpiSummary.totalOrders}</span>
              </span>
            </Pill>
            <Pill className="whitespace-nowrap">
              <Shirt className="h-4 w-4 opacity-80" />
              <span className="text-sm">
                Tailoring: <span className="font-semibold">{kpiSummary.tailoring}</span>
              </span>
            </Pill>

            {ordersLoading && (
              <Pill className="whitespace-nowrap">
                <RefreshCcw className="h-4 w-4 animate-spin opacity-80" />
                <span className="text-sm">Loading orders…</span>
              </Pill>
            )}

            {ordersError && (
              <Pill className="whitespace-nowrap border-red-500/30 bg-red-500/10">
                <span className="text-sm text-red-200">Orders error: {ordersError}</span>
              </Pill>
            )}
          </div>
        </div>

        {/* Quick actions (top) */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            onClick={refreshDemo}
            className={cx(
              "px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition",
              "text-[color:var(--text-primary)] flex items-center gap-2"
            )}
            type="button"
          >
            <RefreshCcw className={cx("h-5 w-5", isRefreshing ? "animate-spin" : "")} />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
            type="button"
          >
            <Download className="h-5 w-5" />
            Export CSV
          </button>

          <Link
            href="/admin/products"
            className="px-5 py-3 rounded-full border bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 border-white/10 text-white shadow-[0_16px_40px_rgba(88,28,135,0.30)] flex items-center gap-2 justify-center"
          >
            <Plus className="h-5 w-5" />
            Add Product
          </Link>

          <button
            onClick={() => setQuickOpen(true)}
            className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
            type="button"
          >
            <Bell className="h-5 w-5" />
            Quick Actions
          </button>

          {/* ✅ REAL LOGOUT BUTTON */}
          <button
            onClick={handleLogout}
            className={cx(
              "px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition",
              "text-[color:var(--text-primary)] flex items-center gap-2",
              logoutLoading ? "opacity-70 pointer-events-none" : ""
            )}
            type="button"
            title="Logout"
          >
            <LogOut className={cx("h-5 w-5", logoutLoading ? "animate-pulse" : "")} />
            {logoutLoading ? "Logging out…" : "Logout"}
          </button>
        </div>
      </div>

      {/* Quick Actions Modal */}
      {quickOpen && (
        <div className="fixed inset-0 z-[70] p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setQuickOpen(false)} />
          <div className="relative mx-auto max-w-3xl mt-16 rounded-2xl border border-white/10 bg-[color:var(--bg-header)]/70 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.55)] overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <div className="text-sm text-[color:var(--text-secondary)]">Quick Actions</div>
                <div className="text-2xl font-semibold text-[color:var(--text-primary)] mt-1">
                  Do common tasks fast
                </div>
                <div className="text-sm text-[color:var(--text-secondary)] mt-1">
                  Tip: Open an order first to use “Mark shipped/completed”.
                </div>
              </div>

              <button
                onClick={() => setQuickOpen(false)}
                className="h-10 w-10 rounded-2xl grid place-items-center border bg-white/10 border-white/10 hover:bg-white/15 transition"
                aria-label="Close"
                type="button"
              >
                <X className="h-5 w-5 text-[color:var(--text-primary)]" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map((a) => {
                const Icon = a.icon
                const Card = (
                  <div
                    className={cx(
                      "rounded-2xl border border-white/10 bg-white/10 hover:bg-white/15 transition",
                      "p-5 flex items-start gap-4 cursor-pointer"
                    )}
                    onClick={() => {
                      if (a.onClick) a.onClick()
                    }}
                    role={a.onClick ? "button" : undefined}
                    tabIndex={a.onClick ? 0 : undefined}
                  >
                    <div
                      className={cx(
                        "h-12 w-12 rounded-2xl grid place-items-center",
                        a.tone ? `bg-gradient-to-r ${a.tone}` : "bg-white/10"
                      )}
                    >
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-lg font-semibold text-[color:var(--text-primary)] truncate">
                        {a.title}
                      </div>
                      <div className="text-sm text-[color:var(--text-secondary)] mt-1">{a.desc}</div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-[color:var(--text-secondary)]" />
                  </div>
                )

                if (a.href) {
                  return (
                    <Link key={a.title} href={a.href} onClick={() => setQuickOpen(false)}>
                      {Card}
                    </Link>
                  )
                }

                return <div key={a.title}>{Card}</div>
              })}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <GlassCard className="mt-8 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex items-center gap-2">
            <Pill className="px-3">
              <Filter className="h-4 w-4 opacity-80" />
              <span className="text-sm font-medium">Filters</span>
            </Pill>

            <div className="hidden md:flex items-center gap-2 text-sm text-[color:var(--text-secondary)]">
              <span>Orders:</span>
              <span className="text-[color:var(--text-primary)]">{kpiSummary.totalOrders}</span>
              <span className="opacity-40">•</span>
              <span>Processing:</span>
              <span className="text-[color:var(--text-primary)]">{kpiSummary.processing}</span>
              <span className="opacity-40">•</span>
              <span>Tailoring:</span>
              <span className="text-[color:var(--text-primary)]">{kpiSummary.tailoring}</span>
              <span className="opacity-40">•</span>
              <span>Completed:</span>
              <span className="text-[color:var(--text-primary)]">{kpiSummary.completed}</span>
            </div>
          </div>

          <div className="flex-1" />

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:flex-wrap">
            {/* Date range */}
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border bg-white/10 border-white/10">
              <CalendarDays className="h-5 w-5 text-[color:var(--text-secondary)]" />
              <select
                className="bg-transparent outline-none text-[color:var(--text-primary)]"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              >
                <option value="today">Today</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="6m">Last 6 months</option>
              </select>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border bg-white/10 border-white/10">
              <span className="text-sm text-[color:var(--text-secondary)]">Status</span>
              <select
                className="bg-transparent outline-none text-[color:var(--text-primary)]"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="Processing">Processing</option>
                <option value="Tailoring">Tailoring</option>
                <option value="Shipped">Shipped</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Search */}
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border bg-white/10 border-white/10 min-w-0 sm:min-w-[280px]">
              <Search className="h-5 w-5 text-[color:var(--text-secondary)]" />
              <input
                className="w-full min-w-0 bg-transparent outline-none text-[color:var(--text-primary)] placeholder:text-[color:var(--text-secondary)]/70"
                placeholder="Search order / customer / product..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            {/* Quick nav pills */}
            <div className="flex flex-wrap gap-2">
              <Link href="/admin/products">
                <Pill className="cursor-pointer whitespace-nowrap">
                  <Database className="h-4 w-4" />
                  Products
                </Pill>
              </Link>
              <Link href="/admin/analytics">
                <Pill className="cursor-pointer whitespace-nowrap">
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </Pill>
              </Link>
              <Link href="/admin/settings">
                <Pill className="cursor-pointer whitespace-nowrap">
                  <Settings className="h-4 w-4" />
                  Settings
                </Pill>
              </Link>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* KPI cards + sparklines */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((s) => {
          const Icon = s.icon
          const sparkData = s.spark.map((v, idx) => ({ idx, v }))
          return (
            <GlassCard key={s.key} className="p-6">
              <div className="flex items-start justify-between">
                <div className={`h-12 w-12 rounded-2xl grid place-items-center ${s.bg}`}>
                  <Icon className={`h-6 w-6 ${s.iconColor}`} />
                </div>
                <div className="text-emerald-300 text-sm font-semibold flex items-center gap-1">
                  <span>↗</span> {s.change}
                </div>
              </div>

              <div className="mt-5 text-sm text-[color:var(--text-secondary)]">{s.title}</div>
              <div className="mt-1 text-4xl font-bold text-[color:var(--text-primary)]">{s.value}</div>

              <div className="mt-4 h-[52px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparkData}>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="v" stroke="#8B5CF6" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          )
        })}
      </div>

      {/* Charts */}
      <div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xl font-semibold text-[color:var(--text-primary)]">Sales Overview</div>
              <div className="text-sm text-[color:var(--text-secondary)] mt-1">Revenue trend (demo)</div>
            </div>
            <div className="text-sm text-emerald-300 font-semibold">↗ +12%</div>
          </div>

          <div className="mt-4 h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sales}>
                <CartesianGrid stroke={gridStroke} strokeDasharray="4 4" />
                <XAxis dataKey="name" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#8B5CF6"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#C4B5FD" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xl font-semibold text-[color:var(--text-primary)]">Sales by Category</div>
              <div className="text-sm text-[color:var(--text-secondary)] mt-1">Share of sold items (demo)</div>
            </div>
            <div className="text-sm text-[color:var(--text-secondary)]">
              Total Orders: <span className="text-[color:var(--text-primary)]">{formatINR(342)}</span>
            </div>
          </div>

          <div className="mt-4 h-[340px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={120}
                  labelLine={false}
                  label={renderPieLabel}
                >
                  {categories.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Orders table */}
      <GlassCard className="mt-8 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="text-2xl font-semibold text-[color:var(--text-primary)]">Orders</div>
            <div className="text-sm text-[color:var(--text-secondary)] mt-1">
              Manage status, view details, and export filtered data.
            </div>
          </div>

          <div className="text-sm text-[color:var(--text-secondary)]">
            Showing{" "}
            <span className="text-[color:var(--text-primary)] font-semibold">{filteredOrders.length}</span>{" "}
            results
          </div>
        </div>

        <div className="mt-6 w-full overflow-x-auto">
          <div className="min-w-[980px]">
            <table className="w-full table-fixed">
              <thead>
                <tr className="text-left text-sm text-[color:var(--text-secondary)] border-b border-white/10">
                  <th className="py-4 font-semibold w-[180px]">Order</th>
                  <th className="py-4 font-semibold w-[220px]">Customer</th>
                  <th className="py-4 font-semibold">Product</th>
                  <th className="py-4 font-semibold w-[140px]">Amount</th>
                  <th className="py-4 font-semibold w-[240px]">Status</th>
                  <th className="py-4 font-semibold w-[140px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={String(o.id)} className="border-t border-white/10 hover:bg-white/5 transition">
                    <td className="py-5 text-violet-300 font-semibold truncate">{String(o.id)}</td>
                    <td className="py-5">
                      <div className="font-semibold text-[color:var(--text-primary)] truncate">{o.customer}</div>
                      <div className="text-xs text-[color:var(--text-secondary)]">{o.date}</div>
                    </td>
                    <td className="py-5 text-[color:var(--text-secondary)] truncate">{o.product}</td>
                    <td className="py-5 text-amber-300 font-bold">{formatMoney(o.amount)}</td>
                    <td className="py-5">
                      <div className="flex flex-col gap-2">
                        <StatusPill status={o.status} />
                        <select
                          className="w-[180px] bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-sm text-[color:var(--text-primary)] outline-none"
                          value={o.status}
                          onChange={(e) => onChangeOrderStatus(o.id, e.target.value)}
                        >
                          <option>Processing</option>
                          <option>Tailoring</option>
                          <option>Shipped</option>
                          <option>Completed</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-5">
                      <button
                        onClick={() => openOrder(o)}
                        className="px-4 py-2 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
                        type="button"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {!ordersLoading && filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[color:var(--text-secondary)]">
                      No orders match your filters.
                    </td>
                  </tr>
                )}

                {ordersLoading && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[color:var(--text-secondary)]">
                      Loading orders…
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </GlassCard>

      {/* Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelected(null)} />
          <div className="absolute right-0 top-0 h-full w-full sm:max-w-[520px] border-l border-white/10 bg-[color:var(--bg-header)]/60 dark:bg-[color:var(--bg-header)]/70 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.55)] overflow-y-auto">
            <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <div className="text-sm text-[color:var(--text-secondary)]">Order Details</div>
                <div className="text-2xl font-semibold text-[color:var(--text-primary)] mt-1">
                  {String(selected.id)}
                </div>
                <div className="mt-3">
                  <StatusPill status={selected.status} />
                </div>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="h-10 w-10 rounded-2xl grid place-items-center border bg-white/10 border-white/10 hover:bg-white/15 transition"
                aria-label="Close"
                type="button"
              >
                <X className="h-5 w-5 text-[color:var(--text-primary)]" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <div className="text-sm text-[color:var(--text-secondary)]">Customer</div>
                <div className="mt-1 text-lg font-semibold text-[color:var(--text-primary)]">
                  {selected.customer}
                </div>
                <div className="mt-1 text-sm text-[color:var(--text-secondary)]">
                  {selected.phone} • {selected.address}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <div className="text-sm text-[color:var(--text-secondary)]">Product</div>
                <div className="mt-1 text-[color:var(--text-primary)] font-semibold">{selected.product}</div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-sm text-[color:var(--text-secondary)]">Amount</div>
                  <div className="text-amber-300 font-bold">{formatMoney(selected.amount)}</div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-sm text-[color:var(--text-secondary)]">Payment</div>
                  <div className="text-[color:var(--text-primary)]">{selected.payment}</div>
                </div>

                {selected.paymentRow && (
                  <div className="mt-3 text-xs text-[color:var(--text-secondary)]">
                    Payment row loaded (payments table)
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <div className="text-sm text-[color:var(--text-secondary)]">Notes</div>
                <div className="mt-1 text-[color:var(--text-primary)]">{selected.notes}</div>
              </div>

              {Array.isArray(selected.items) && selected.items.length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="text-sm text-[color:var(--text-secondary)]">Items</div>
                  <div className="mt-3 space-y-2">
                    {selected.items.map((it, idx) => (
                      <div key={it.id ?? idx} className="flex items-center justify-between gap-4">
                        <div className="text-sm text-[color:var(--text-primary)] truncate">
                          {it.product_name ?? it.title ?? it.name ?? "Item"}
                        </div>
                        <div className="text-sm text-[color:var(--text-secondary)]">
                          {it.qty ?? it.quantity ?? 1} × {formatMoney(it.price ?? it.unit_price ?? 0)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <div className="text-sm text-[color:var(--text-secondary)]">Update Status</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Processing", "Tailoring", "Shipped", "Completed"].map((s) => (
                    <button
                      key={s}
                      onClick={() => onChangeOrderStatus(selected.id, s)}
                      type="button"
                      className={cx(
                        "px-4 py-2 rounded-full border text-sm transition",
                        "bg-white/10 border-white/10 hover:bg-white/15",
                        selected.status === s ? "ring-2 ring-violet-500/60" : "",
                        "text-[color:var(--text-primary)]"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => showToast("Connect: invoice / print", "info")}
                  className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)]"
                  type="button"
                >
                  Print / Invoice
                </button>
                <button
                  onClick={() => showToast("Connect: WhatsApp API", "info")}
                  className="px-5 py-3 rounded-full border bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 border-white/10 text-white shadow-[0_16px_40px_rgba(88,28,135,0.30)]"
                  type="button"
                >
                  Message Customer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}