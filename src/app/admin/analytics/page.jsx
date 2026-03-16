"use client";

import { useEffect, useMemo, useState } from "react";
import supabase from "@/lib/supabaseClient";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  TrendingUp,
  IndianRupee,
  Package,
  Users,
  ShoppingBag,
  CalendarDays,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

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
  );
}

function readCssVars() {
  const cs = getComputedStyle(document.documentElement);

  return {
    textPrimary: cs.getPropertyValue("--text-primary").trim() || "#fff",
    textSecondary:
      cs.getPropertyValue("--text-secondary").trim() ||
      "rgba(255,255,255,0.7)",
    borderSoft:
      cs.getPropertyValue("--border-soft").trim() ||
      "rgba(255,255,255,0.12)",
    bgHeader:
      cs.getPropertyValue("--bg-header").trim() ||
      "rgba(8,12,24,0.92)",
  };
}

function formatINR(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(n || 0));
}

function Kpi({ icon: Icon, title, value, trend }) {
  const positive = trend >= 0;

  return (
    <GlassCard className="p-6">
      <div className="flex items-start justify-between">

        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 grid place-items-center">
          <Icon className="h-6 w-6 text-white" />
        </div>

        {trend !== null && (
          <div
            className={`text-xs flex items-center gap-1 ${
              positive ? "text-green-400" : "text-red-400"
            }`}
          >
            {positive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div className="mt-4 text-sm text-[color:var(--text-secondary)]">
        {title}
      </div>

      <div className="text-3xl font-bold text-[color:var(--text-primary)]">
        {value}
      </div>
    </GlassCard>
  );
}

export default function AnalyticsPage() {

  const [range, setRange] = useState("6m");
  const [vars, setVars] = useState(readCssVars());

  const [loading, setLoading] = useState(true);

  const [kpis, setKpis] = useState({
    revenue: 0,
    orders: 0,
    customers: 0,
    products: 0,
  });

  const [revenue, setRevenue] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    const update = () => setVars(readCssVars());
    update();
  }, []);

  function rangeStartISO(r) {

    const now = new Date();
    const d = new Date(now);

    if (r === "7d") d.setDate(d.getDate() - 7);
    else if (r === "30d") d.setDate(d.getDate() - 30);
    else if (r === "3m") d.setMonth(d.getMonth() - 3);
    else if (r === "6m") d.setMonth(d.getMonth() - 6);
    else if (r === "1y") d.setFullYear(d.getFullYear() - 1);

    return d.toISOString().slice(0, 10);
  }

  async function loadAll() {

    setLoading(true);

    try {

      const startDay = rangeStartISO(range);

      const { data: daily } = await supabase
        .from("analytics_daily")
        .select("*")
        .gte("day", startDay)
        .order("day");

      const revSeries =
        daily?.map((r) => ({
          name: new Date(r.day).toLocaleDateString("en-IN", {
            month: "short",
            day: "2-digit",
          }),
          value: Number(r.revenue || 0),
        })) || [];

      const ordSeries =
        daily?.map((r) => ({
          name: new Date(r.day).toLocaleDateString("en-IN", {
            month: "short",
            day: "2-digit",
          }),
          value: Number(r.orders_count || 0),
        })) || [];

      const revenueSum = daily?.reduce(
        (s, r) => s + Number(r.revenue || 0),
        0
      );

      const ordersSum = daily?.reduce(
        (s, r) => s + Number(r.orders_count || 0),
        0
      );

      const customersSum = daily?.reduce(
        (s, r) => s + Number(r.customers_count || 0),
        0
      );

      const { count: productsCount } = await supabase
        .from("products")
        .select("id", { count: "exact", head: true });

      setRevenue(revSeries);
      setOrders(ordSeries);

      setKpis({
        revenue: revenueSum,
        orders: ordersSum,
        customers: customersSum,
        products: productsCount || 0,
      });

    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  }

  useEffect(() => {

    loadAll();

    const interval = setInterval(loadAll, 60000); // auto refresh

    return () => clearInterval(interval);

  }, [range]);

  return (
    <main className="min-h-screen px-6 py-10 max-w-[1400px] mx-auto">

      <div className="flex justify-between mb-8">

        <h1 className="text-4xl font-bold">Analytics Dashboard</h1>

        <div className="flex gap-3">

          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="px-4 py-2 rounded-lg bg-black/30"
          >
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
            <option value="3m">3 Months</option>
            <option value="6m">6 Months</option>
            <option value="1y">1 Year</option>
          </select>

          <button
            onClick={loadAll}
            className="px-4 py-2 rounded-lg bg-indigo-600 flex items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : <TrendingUp />}
            Refresh
          </button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        <Kpi icon={IndianRupee} title="Revenue" value={formatINR(kpis.revenue)} />
        <Kpi icon={ShoppingBag} title="Orders" value={kpis.orders} />
        <Kpi icon={Users} title="Customers" value={kpis.customers} />
        <Kpi icon={Package} title="Products" value={kpis.products} />

      </div>

      {/* Revenue Chart */}
      <GlassCard className="p-6 mt-10">

        <h3 className="text-xl font-semibold mb-6">Revenue Overview</h3>

        <div className="h-[350px]">

          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenue}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="name" />
              <YAxis />

              <Tooltip />

              <Line
                dataKey="value"
                stroke="#6366F1"
                strokeWidth={3}
                dot={{ r: 3 }}
              />

            </LineChart>
          </ResponsiveContainer>

        </div>

      </GlassCard>

      {/* Orders Chart */}

      <GlassCard className="p-6 mt-10">

        <h3 className="text-xl font-semibold mb-6">Orders Volume</h3>

        <div className="h-[350px]">

          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={orders}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="name" />
              <YAxis />

              <Tooltip />

              <Bar dataKey="value" fill="#3B82F6" />

            </BarChart>
          </ResponsiveContainer>

        </div>

      </GlassCard>

    </main>
  );
}