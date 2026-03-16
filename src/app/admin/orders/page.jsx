"use client";

import { useEffect, useMemo, useState } from "react";
import supabase from "@/lib/supabaseClient"
import {
  Search,
  Filter,
  RefreshCcw,
  Eye,
  X,
  Download,
  Truck,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

function cx(...c) {
  return c.filter(Boolean).join(" ");
}

function GlassCard({ children, className = "" }) {
  return (
    <div
      className={cx(
        "rounded-[18px] border",
        "bg-[color:var(--bg-header)]/30 dark:bg-[color:var(--bg-header)]/45",
        "border-[color:var(--border-soft)]",
        "backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.25)]",
        className
      )}
    >
      {children}
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    pending: "bg-white/10 text-white/70 border-white/10",
    confirmed: "bg-blue-500/15 text-blue-300 border-blue-500/20",
    processing: "bg-orange-500/15 text-orange-300 border-orange-500/20",
    shipped: "bg-violet-500/15 text-violet-300 border-violet-500/20",
    delivered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
    cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/20",
  };
  const cls = map[status] || map.pending;
  return (
    <span className={cx("inline-flex items-center px-3 py-1.5 rounded-full border text-xs font-semibold", cls)}>
      {String(status || "pending").toUpperCase()}
    </span>
  );
}

function PayPill({ method, status }) {
  const s = `${method || ""}/${status || ""}`.toLowerCase();
  const tone =
    status === "paid"
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/20"
      : "bg-amber-500/15 text-amber-300 border-amber-500/20";
  return (
    <span className={cx("inline-flex items-center px-3 py-1.5 rounded-full border text-xs font-semibold", tone)}>
      {s.replace("/", " • ").toUpperCase()}
    </span>
  );
}

function formatINR(n) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(n || 0));
  } catch {
    return `₹${n}`;
  }
}

export default function OrdersAdminPage() {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [payFilter, setPayFilter] = useState("all"); // all | paid | pending
  const [methodFilter, setMethodFilter] = useState("all"); // all | online | cod

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(null), 2200);
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("id,user_id,total_amount,payment_method,payment_status,order_status,address,items,paid_at,created_at,updated_at")
      .order("created_at", { ascending: false })
      .limit(300);

    if (error) {
      showToast(error.message);
      setOrders([]);
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (orders || []).filter((o) => {
      const matchesQ =
        !q ||
        String(o.id).toLowerCase().includes(q) ||
        String(o.user_id || "").toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" ? true : o.order_status === statusFilter;
      const matchesPay = payFilter === "all" ? true : o.payment_status === payFilter;
      const matchesMethod = methodFilter === "all" ? true : o.payment_method === methodFilter;

      return matchesQ && matchesStatus && matchesPay && matchesMethod;
    });
  }, [orders, query, statusFilter, payFilter, methodFilter]);

  const kpis = useMemo(() => {
    const total = filtered.length;
    const paid = filtered.filter((o) => o.payment_status === "paid").length;
    const cod = filtered.filter((o) => o.payment_method === "cod").length;
    const revenue = filtered.reduce((a, o) => a + (Number(o.total_amount) || 0), 0);
    return { total, paid, cod, revenue };
  }, [filtered]);

  const updateOrderStatus = async (id, nextStatus) => {
    setBusy(true);
    const { error } = await supabase.from("orders").update({ order_status: nextStatus }).eq("id", id);
    if (error) showToast(error.message);
    else {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, order_status: nextStatus } : o)));
      if (selected?.id === id) setSelected((s) => ({ ...s, order_status: nextStatus }));
      showToast(`Updated: ${nextStatus}`);
    }
    setBusy(false);
  };

  const markPaidOnline = async (id) => {
    // Online payment success webhook normally does this,
    // but admin fallback button is useful.
    setBusy(true);
    const { error } = await supabase.from("orders").update({ payment_status: "paid" }).eq("id", id);
    if (error) showToast(error.message);
    else {
      // DB trigger will auto-confirm + paid_at
      await fetchOrders();
      showToast("Payment marked paid (online)");
    }
    setBusy(false);
  };

  const exportCSV = () => {
    const rows = [
      ["id", "user_id", "total_amount", "payment_method", "payment_status", "order_status", "created_at"].join(","),
      ...filtered.map((o) =>
        [
          o.id,
          o.user_id || "",
          o.total_amount || 0,
          o.payment_method || "",
          o.payment_status || "",
          o.order_status || "",
          o.created_at || "",
        ].join(",")
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen px-6 py-10 max-w-[1400px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60]">
          <div className="px-4 py-3 rounded-2xl border bg-[color:var(--bg-header)]/70 border-white/10 text-[color:var(--text-primary)] backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.35)]">
            <div className="text-sm font-semibold">{toast}</div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div>
          <h1 className="text-5xl font-bold tracking-tight font-playfair text-[color:var(--text-primary)]">Orders</h1>
          <p className="mt-3 text-[color:var(--text-secondary)]">Supabase-connected orders with COD + Online logic.</p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-white/10 border-white/10 text-sm text-[color:var(--text-primary)]/85">
              <ClipboardList className="h-4 w-4 opacity-80" /> Total: <b>{kpis.total}</b>
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-white/10 border-white/10 text-sm text-[color:var(--text-primary)]/85">
              <CheckCircle2 className="h-4 w-4 opacity-80" /> Paid: <b>{kpis.paid}</b>
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-white/10 border-white/10 text-sm text-[color:var(--text-primary)]/85">
              <Truck className="h-4 w-4 opacity-80" /> COD: <b>{kpis.cod}</b>
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-white/10 border-white/10 text-sm text-[color:var(--text-primary)]/85">
              Revenue: <b className="text-amber-300">{formatINR(kpis.revenue)}</b>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchOrders}
            className={cx(
              "px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition",
              "text-[color:var(--text-primary)] flex items-center gap-2",
              loading || busy ? "opacity-70 pointer-events-none" : ""
            )}
          >
            <RefreshCcw className={cx("h-5 w-5", loading ? "animate-spin" : "")} />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportCSV}
            className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
          >
            <Download className="h-5 w-5" />
            Export CSV
          </button>
        </div>
      </div>

      <GlassCard className="mt-8 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border bg-white/10 border-white/10 min-w-0 sm:min-w-[320px]">
            <Search className="h-5 w-5 text-[color:var(--text-secondary)]" />
            <input
              className="w-full min-w-0 bg-transparent outline-none text-[color:var(--text-primary)] placeholder:text-[color:var(--text-secondary)]/70"
              placeholder="Search by order id / user id..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <span className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border bg-white/10 border-white/10">
              <Filter className="h-4 w-4 text-[color:var(--text-secondary)]" />
              <select
                className="bg-transparent outline-none text-[color:var(--text-primary)]"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">pending</option>
                <option value="confirmed">confirmed</option>
                <option value="processing">processing</option>
                <option value="shipped">shipped</option>
                <option value="delivered">delivered</option>
                <option value="cancelled">cancelled</option>
              </select>
            </span>

            <span className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border bg-white/10 border-white/10">
              <select
                className="bg-transparent outline-none text-[color:var(--text-primary)]"
                value={payFilter}
                onChange={(e) => setPayFilter(e.target.value)}
              >
                <option value="all">All Payments</option>
                <option value="pending">pending</option>
                <option value="paid">paid</option>
              </select>
            </span>

            <span className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border bg-white/10 border-white/10">
              <select
                className="bg-transparent outline-none text-[color:var(--text-primary)]"
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
              >
                <option value="all">All Methods</option>
                <option value="online">online</option>
                <option value="cod">cod</option>
              </select>
            </span>
          </div>

          <div className="flex-1" />

          <div className="text-sm text-[color:var(--text-secondary)]">
            Showing <b className="text-[color:var(--text-primary)]">{filtered.length}</b>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="mt-8 p-6">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[1050px]">
            <table className="w-full table-fixed">
              <thead>
                <tr className="text-left text-sm text-[color:var(--text-secondary)] border-b border-white/10">
                  <th className="py-4 font-semibold w-[260px]">Order</th>
                  <th className="py-4 font-semibold w-[220px]">User</th>
                  <th className="py-4 font-semibold w-[150px]">Total</th>
                  <th className="py-4 font-semibold w-[260px]">Payment</th>
                  <th className="py-4 font-semibold w-[260px]">Status</th>
                  <th className="py-4 font-semibold w-[140px]">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[color:var(--text-secondary)]">
                      Loading…
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[color:var(--text-secondary)]">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((o) => (
                    <tr key={o.id} className="border-t border-white/10 hover:bg-white/5 transition">
                      <td className="py-5">
                        <div className="font-semibold text-violet-300 truncate">{o.id}</div>
                        <div className="text-xs text-[color:var(--text-secondary)]">{o.created_at}</div>
                      </td>

                      <td className="py-5 text-[color:var(--text-secondary)] truncate">{o.user_id || "-"}</td>

                      <td className="py-5 text-amber-300 font-bold">{formatINR(o.total_amount)}</td>

                      <td className="py-5">
                        <div className="flex flex-col gap-2">
                          <PayPill method={o.payment_method} status={o.payment_status} />
                          {o.payment_method === "online" && o.payment_status !== "paid" ? (
                            <button
                              disabled={busy}
                              onClick={() => markPaidOnline(o.id)}
                              className="w-fit px-3 py-2 rounded-xl border bg-white/10 border-white/10 hover:bg-white/15 transition text-xs text-[color:var(--text-primary)]"
                              type="button"
                            >
                              Mark Paid (Online)
                            </button>
                          ) : null}
                        </div>
                      </td>

                      <td className="py-5">
                        <div className="flex flex-col gap-2">
                          <StatusPill status={o.order_status} />
                          <select
                            disabled={busy}
                            className="w-[210px] bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-sm text-[color:var(--text-primary)] outline-none"
                            value={o.order_status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                          >
                            <option value="pending">pending</option>
                            <option value="confirmed">confirmed</option>
                            <option value="processing">processing</option>
                            <option value="shipped">shipped</option>
                            <option value="delivered">delivered</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                          <div className="text-xs text-[color:var(--text-secondary)]">
                            (COD delivered ⇒ auto paid ✅)
                          </div>
                        </div>
                      </td>

                      <td className="py-5">
                        <button
                          onClick={() => setSelected(o)}
                          className="px-4 py-2 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
                          type="button"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </GlassCard>

      {selected && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelected(null)} />
          <div className="absolute right-0 top-0 h-full w-full sm:max-w-[560px] border-l border-white/10 bg-[color:var(--bg-header)]/60 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.55)] overflow-y-auto">
            <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <div className="text-sm text-[color:var(--text-secondary)]">Order</div>
                <div className="text-xl font-semibold text-[color:var(--text-primary)] mt-1 break-all">{selected.id}</div>
                <div className="mt-3 flex gap-2 flex-wrap">
                  <StatusPill status={selected.order_status} />
                  <PayPill method={selected.payment_method} status={selected.payment_status} />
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
                <div className="text-sm text-[color:var(--text-secondary)]">Total</div>
                <div className="mt-1 text-2xl font-bold text-amber-300">{formatINR(selected.total_amount)}</div>
                <div className="mt-2 text-xs text-[color:var(--text-secondary)]">
                  paid_at: {selected.paid_at || "-"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <div className="text-sm text-[color:var(--text-secondary)]">Address</div>
                <pre className="mt-2 text-xs text-[color:var(--text-primary)] whitespace-pre-wrap break-words">
                  {JSON.stringify(selected.address || {}, null, 2)}
                </pre>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <div className="text-sm text-[color:var(--text-secondary)]">Items</div>
                <pre className="mt-2 text-xs text-[color:var(--text-primary)] whitespace-pre-wrap break-words">
                  {JSON.stringify(selected.items || [], null, 2)}
                </pre>
              </div>

              <div className="text-xs text-[color:var(--text-secondary)]">
                Note: Online paid ⇒ auto confirm ✅ | COD delivered ⇒ auto paid ✅ (DB triggers).
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}