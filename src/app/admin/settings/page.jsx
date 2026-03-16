

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import supabase from "@/lib/supabaseClient";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Upload,
  Shield,
  Bell,
  Paintbrush,
  Save,
  KeyRound,
  Palette,
  Sun,
  Moon,
  LayoutDashboard,
  FileText,
  Users,
  BadgePercent,
  Truck,
  CreditCard,
  Languages,
  Database,
  Trash2,
  Download,
  RefreshCcw,
  Search,
  Link2,
  AlertTriangle,
  CheckCircle2,
  TimerReset,
  Loader2,
} from "lucide-react";

/**
 * ✅ DB-Controlled Admin Settings (Supabase)
 * Table: public.admin_settings
 * Columns: setting_key (pk), data (jsonb)
 * Key used: 'main'
 */

const SETTINGS_KEY = "main";

const DEFAULTS = {
  storeName: "Chand Tailor",
  brandTagline: "Premium Custom Tailoring",
  email: "admin@chandtailor.com",
  supportEmail: "support@chandtailor.com",
  phone: "+91 7055902068",
  whatsapp: "+91 7055902068",
  website: "https://chandtailor.com",
  address: "Baheri, Bareilly, Uttar Pradesh, India",
  googleMapLink: "",
  social: { instagram: "", facebook: "", youtube: "", twitter: "" },

  currency: "INR",
  currencySymbol: "₹",
  locale: "en-IN",
  timezone: "Asia/Kolkata",
  dateFormat: "DD MMM YYYY",

  themeMode: "system",
  brand: {
    primary: "#7c3aed",
    secondary: "#2563eb",
    accent: "#06b6d4",
    radius: 18,
    fontHeading: "Playfair Display",
    fontBody: "Inter",
  },
  logo: { url: "" },
  watermark: { enabled: false, text: "Chand Tailor", opacity: 0.08 },

  notifications: {
    orderAlerts: true,
    lowStockAlerts: true,
    dailySummary: false,
    summaryTime: "20:00",
    smsEnabled: false,
    emailEnabled: true,
    whatsappEnabled: true,
  },

  inventory: { lowStockThreshold: 5, autoSKU: true, allowBackorders: false, showOutOfStock: true },
  orders: {
    orderPrefix: "CT-",
    invoicePrefix: "INV-",
    autoInvoice: true,
    autoConfirmPaidOrders: false,
    allowCOD: true,
    allowReturns: true,
    returnWindowDays: 7,
  },

  shipping: {
    enabled: true,
    freeShippingEnabled: true,
    freeShippingMin: 999,
    flatRateEnabled: true,
    flatRate: 69,
    expressEnabled: true,
    expressRate: 149,
    dispatchDays: 1,
    deliveryEtaText: "Delivery in 3–7 days",
  },

  payments: {
    provider: "razorpay",
    razorpayKeyId: "",
    stripePublishableKey: "",
    paypalClientId: "",
    manualPaymentInstructions: "Pay via UPI and send screenshot to WhatsApp.",
    upiId: "",
    gstEnabled: false,
    gstin: "",
  },

  marketing: {
    couponsEnabled: true,
    couponPrefix: "CT",
    abandonedCartEnabled: false,
    referralEnabled: false,
    referralReward: 50,
  },

  seo: {
    siteTitle: "Chand Tailor",
    metaDescription: "Premium custom tailoring and embroidery services.",
    keywords: "tailor, stitching, kurta, suit, embroidery, baheri",
    ogImageUrl: "",
    indexable: true,
  },

  policies: {
    privacyPolicy: "Write your privacy policy here...",
    refundPolicy: "Write your refund/return policy here...",
    terms: "Write your terms & conditions here...",
  },

  security: {
    twoFA: false,
    requireStrongPasswords: true,
    sessionTimeoutMin: 60,
    allowMultipleSessions: true,
    maintenanceMode: false,
    maintenanceMessage: "We’re upgrading the store. Please check back soon.",
  },

  roles: { adminEmails: ["admin@chandtailor.com"], staffEmails: [], viewerEmails: [] },

  notes: "Premium custom tailoring admin settings.",
};

function cn(...arr) {
  return arr.filter(Boolean).join(" ");
}

function GlassCard({ children, className = "" }) {
  return (
    <div
      className={cn(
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

function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-white/10 border-white/10 text-[color:var(--text-primary)]/80",
    success: "bg-emerald-500/15 border-emerald-500/20 text-emerald-200",
    warn: "bg-amber-500/15 border-amber-500/20 text-amber-200",
    danger: "bg-rose-500/15 border-rose-500/20 text-rose-200",
    info: "bg-cyan-500/15 border-cyan-500/20 text-cyan-200",
  };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-xs border", tones[tone])}>
      {children}
    </span>
  );
}

function SectionTitle({ icon: Icon, title, desc, right }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-2xl bg-white/10 border border-white/10 grid place-items-center">
          <Icon className="h-5 w-5 text-[color:var(--text-primary)]" />
        </div>
        <div>
          <div className="text-lg font-semibold text-[color:var(--text-primary)]">{title}</div>
          {desc ? <div className="text-sm text-[color:var(--text-secondary)] mt-0.5">{desc}</div> : null}
        </div>
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}

function Toggle({ value, onChange, label, hint, disabled }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className={cn("font-medium", disabled ? "text-white/40" : "text-[color:var(--text-primary)]")}>
          {label}
        </div>
        {hint ? <div className="text-sm text-[color:var(--text-secondary)]">{hint}</div> : null}
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && onChange(!value)}
        className={cn(
          "relative h-9 w-16 rounded-full border transition",
          "border-white/10 bg-white/10 hover:bg-white/15",
          value ? "ring-2 ring-violet-500/60" : "",
          disabled ? "opacity-40 cursor-not-allowed hover:bg-white/10" : ""
        )}
        aria-label={label}
      >
        <span
          className={cn(
            "absolute top-1/2 -translate-y-1/2 h-7 w-7 rounded-full transition",
            "bg-white/80",
            value ? "left-8" : "left-1"
          )}
        />
      </button>
    </div>
  );
}

function Field({ icon: Icon, label, hint, error, right, ...props }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <label className="block text-sm font-medium text-[color:var(--text-primary)]">{label}</label>
        {right ? <div>{right}</div> : null}
      </div>
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl border px-4 py-3",
          error ? "border-rose-500/40 bg-rose-500/10" : "border-[color:var(--border-soft)] bg-white/10 dark:bg-white/5"
        )}
      >
        {Icon ? <Icon className="h-5 w-5 text-[color:var(--text-secondary)]" /> : null}
        <input
          className="w-full bg-transparent outline-none text-[color:var(--text-primary)] placeholder:text-[color:var(--text-secondary)]/70"
          {...props}
        />
      </div>
      {error ? <div className="text-xs text-rose-200 mt-2">{error}</div> : null}
      {hint ? <div className="text-xs text-[color:var(--text-secondary)] mt-2">{hint}</div> : null}
    </div>
  );
}

function TextArea({ icon: Icon, label, hint, ...props }) {
  return (
    <div>
      <label className="block text-sm font-medium text-[color:var(--text-primary)] mb-2">{label}</label>
      <div className="flex gap-3 rounded-2xl border border-[color:var(--border-soft)] bg-white/10 dark:bg-white/5 px-4 py-3">
        {Icon ? <Icon className="h-5 w-5 text-[color:var(--text-secondary)] mt-1" /> : null}
        <textarea
          className="w-full bg-transparent outline-none text-[color:var(--text-primary)] placeholder:text-[color:var(--text-secondary)]/70 min-h-[110px] resize-none"
          {...props}
        />
      </div>
      {hint ? <div className="text-xs text-[color:var(--text-secondary)] mt-2">{hint}</div> : null}
    </div>
  );
}

function Select({ label, value, onChange, options, hint }) {
  return (
    <div>
      <label className="block text-sm font-medium text-[color:var(--text-primary)] mb-2">{label}</label>
      <select
        className="w-full rounded-2xl border border-[color:var(--border-soft)] bg-white/10 dark:bg-white/5 px-4 py-3 outline-none text-[color:var(--text-primary)]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value ?? o} value={o.value ?? o}>
            {o.label ?? o}
          </option>
        ))}
      </select>
      {hint ? <div className="text-xs text-[color:var(--text-secondary)] mt-2">{hint}</div> : null}
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-white/10" />;
}

function PillTabs({ tabs, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((t) => {
        const is = active === t.key;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange(t.key)}
            className={cn(
              "px-4 py-2 rounded-full border text-sm transition flex items-center gap-2",
              is
                ? "bg-white/15 border-white/15 text-[color:var(--text-primary)]"
                : "bg-white/10 border-white/10 hover:bg-white/15 text-[color:var(--text-secondary)]"
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

function ListEditor({ label, hint, values, onChange, placeholder = "Add value..." }) {
  const [input, setInput] = useState("");
  const add = () => {
    const v = input.trim();
    if (!v) return;
    if (values.includes(v)) return;
    onChange([...values, v]);
    setInput("");
  };
  const remove = (v) => onChange(values.filter((x) => x !== v));

  return (
    <div>
      <label className="block text-sm font-medium text-[color:var(--text-primary)] mb-2">{label}</label>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-2xl border border-[color:var(--border-soft)] bg-white/10 dark:bg-white/5 px-4 py-3 outline-none text-[color:var(--text-primary)] placeholder:text-[color:var(--text-secondary)]/70"
        />
        <button
          type="button"
          onClick={add}
          className="px-4 py-3 rounded-2xl border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)]"
        >
          Add
        </button>
      </div>

      {hint ? <div className="text-xs text-[color:var(--text-secondary)] mt-2">{hint}</div> : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {values.length ? (
          values.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/10 text-sm text-[color:var(--text-primary)]"
            >
              {v}
              <button type="button" onClick={() => remove(v)} className="opacity-80 hover:opacity-100">
                <Trash2 className="h-4 w-4" />
              </button>
            </span>
          ))
        ) : (
          <div className="text-sm text-[color:var(--text-secondary)]">No items yet.</div>
        )}
      </div>
    </div>
  );
}

function validateEmail(v) {
  const s = String(v || "").trim();
  if (!s) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}
function validateUrl(v) {
  const s = String(v || "").trim();
  if (!s) return true;
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}
function validatePhone(v) {
  const s = String(v || "").trim();
  if (!s) return true;
  return /^[+]?[\d\s()-]{7,}$/.test(s);
}

export default function SettingsPage() {
  const [tab, setTab] = useState("general");
  const [q, setQ] = useState("");

  const [data, setData] = useState(DEFAULTS);
  const [logoPreview, setLogoPreview] = useState("");
  const [dirty, setDirty] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  // ✅ Load from Supabase (single row: setting_key='main')
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const { data: row, error } = await supabase
          .from("admin_settings")
          .select("data")
          .eq("setting_key", SETTINGS_KEY)
          .maybeSingle();

        if (error) throw error;

        const merged = row?.data ? deepMerge(DEFAULTS, row.data) : DEFAULTS;
        if (!mounted) return;

        setData(merged);
        setLogoPreview(merged?.logo?.url || "");
        setDirty(false);
      } catch (e) {
        console.error("Settings load error:", e);
        if (mounted) setToast({ type: "danger", msg: "DB se settings load nahi hui. Console check karo." });
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Apply theme vars live
  useEffect(() => {
    const root = document.documentElement;
    const setVar = (k, v) => root.style.setProperty(k, v);

    setVar("--brand-primary", data.brand.primary);
    setVar("--brand-secondary", data.brand.secondary);
    setVar("--brand-accent", data.brand.accent);
    setVar("--radius-xl", `${data.brand.radius}px`);

    const mode = data.themeMode;
    if (mode === "light") root.classList.remove("dark");
    if (mode === "dark") root.classList.add("dark");
  }, [data.brand, data.themeMode]);

  // auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const errors = useMemo(() => {
    const e = {};
    if (!validateEmail(data.email)) e.email = "Invalid email format.";
    if (!validateEmail(data.supportEmail)) e.supportEmail = "Invalid email format.";
    if (!validateUrl(data.website)) e.website = "Invalid URL.";
    if (!validateUrl(data.googleMapLink)) e.googleMapLink = "Invalid URL.";
    if (!validatePhone(data.phone)) e.phone = "Invalid phone format.";
    if (!validatePhone(data.whatsapp)) e.whatsapp = "Invalid WhatsApp number format.";
    if (data.payments.gstEnabled && !data.payments.gstin?.trim()) e.gstin = "GSTIN required when GST is enabled.";
    if (data.shipping.freeShippingEnabled && Number(data.shipping.freeShippingMin) < 0) e.freeShippingMin = "Must be 0 or more.";
    if (Number(data.inventory.lowStockThreshold) < 0) e.lowStockThreshold = "Must be 0 or more.";
    if (Number(data.orders.returnWindowDays) < 0) e.returnWindowDays = "Must be 0 or more.";
    if (Number(data.security.sessionTimeoutMin) < 5) e.sessionTimeoutMin = "Minimum 5 minutes.";
    if (data.watermark.opacity < 0.01 || data.watermark.opacity > 0.3) e.watermarkOpacity = "Opacity should be 0.01–0.30.";
    return e;
  }, [data]);

  const hasErrors = Object.keys(errors).length > 0;
  const canSave = dirty && !saving && !loading && !hasErrors;

  const update = (path, value) => {
    setData((prev) => {
      const next = structuredClone(prev);
      const keys = path.split(".");
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
      cur[keys[keys.length - 1]] = value;
      return next;
    });
    setDirty(true);
  };

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLogoPreview(url);
    update("logo.url", url);
  };

  // ✅ Save to Supabase (upsert single row)
  const saveAll = async () => {
    try {
      if (hasErrors) {
        setToast({ type: "danger", msg: "Pehle errors fix karo." });
        return;
      }

      setSaving(true);
      const payload = { ...data, logo: { url: data.logo.url || logoPreview } };

      const { error } = await supabase
        .from("admin_settings")
        .upsert({ setting_key: SETTINGS_KEY, data: payload }, { onConflict: "setting_key" });

      if (error) throw error;

      setDirty(false);
      setToast({ type: "success", msg: "Settings DB me save ho gayi ✅" });
    } catch (e) {
      console.error("Settings save error:", e);
      setToast({ type: "danger", msg: "Save fail. Console check karo." });
    } finally {
      setSaving(false);
    }
  };

  const resetToDefaults = () => {
    setData(DEFAULTS);
    setLogoPreview("");
    setDirty(true);
    setToast({ type: "warn", msg: "Defaults loaded. Ab Save karo." });
  };

  const exportJSON = () => {
    const payload = { ...data, logo: { url: data.logo.url || logoPreview } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "admin-settings.json";
    a.click();
    setToast({ type: "info", msg: "Exported settings JSON." });
  };

  const importJSON = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const merged = deepMerge(DEFAULTS, parsed);
        setData(merged);
        setLogoPreview(merged?.logo?.url || "");
        setDirty(true);
        setToast({ type: "success", msg: "Imported JSON. Ab Save karo." });
      } catch {
        setToast({ type: "danger", msg: "Invalid JSON file." });
      }
    };
    reader.readAsText(file);
  };

  const tabs = [
    { key: "general", label: "General", icon: LayoutDashboard },
    { key: "branding", label: "Branding", icon: Palette },
    { key: "orders", label: "Orders & Inventory", icon: Truck },
    { key: "payments", label: "Payments", icon: CreditCard },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "seo", label: "SEO", icon: Search },
    { key: "policies", label: "Policies", icon: FileText },
    { key: "security", label: "Security", icon: Shield },
    { key: "access", label: "Access", icon: Users },
    { key: "backup", label: "Backup", icon: Database },
  ];

  const filteredTabs = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return tabs;
    return tabs.filter((t) => t.label.toLowerCase().includes(s));
  }, [q]);

  const StatusPill = useMemo(() => {
    if (loading) return <Badge tone="info">Loading…</Badge>;
    if (saving) return <Badge tone="info">Saving…</Badge>;
    if (!dirty) return <Badge tone="success">Saved</Badge>;
    if (hasErrors) return <Badge tone="danger">Fix errors</Badge>;
    return <Badge tone="warn">Unsaved</Badge>;
  }, [loading, saving, dirty, hasErrors]);

  return (
    <main className="min-h-screen px-6 py-10 max-w-[1300px] mx-auto">
      {/* Toast */}
      {toast ? (
        <div className="fixed top-6 right-6 z-50">
          <div
            className={cn(
              "px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-[0_12px_30px_rgba(0,0,0,0.35)]",
              toast.type === "success" && "bg-emerald-500/15 border-emerald-500/25 text-emerald-100",
              toast.type === "warn" && "bg-amber-500/15 border-amber-500/25 text-amber-100",
              toast.type === "danger" && "bg-rose-500/15 border-rose-500/25 text-rose-100",
              toast.type === "info" && "bg-cyan-500/15 border-cyan-500/25 text-cyan-100"
            )}
          >
            <div className="flex items-center gap-2">
              <div className="text-sm">{toast.msg}</div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Header */}
      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-5xl font-bold tracking-tight font-playfair text-[color:var(--text-primary)]">
                Settings
              </h1>
              {StatusPill}
            </div>
            <p className="mt-3 text-[color:var(--text-secondary)] max-w-2xl">
              DB-controlled settings. Branding / payments / shipping / SEO / policies — sab admin se manage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={resetToDefaults}
              className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)]/85 flex items-center gap-2"
              type="button"
            >
              <TimerReset className="h-5 w-5" />
              Reset Defaults
            </button>

            <button
              onClick={saveAll}
              disabled={!canSave}
              className={cn(
                "px-6 py-3 rounded-full border transition flex items-center gap-2",
                canSave
                  ? "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 border-white/10 text-white shadow-[0_16px_40px_rgba(88,28,135,0.30)]"
                  : "bg-white/10 border-white/10 text-white/50 cursor-not-allowed"
              )}
              type="button"
            >
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Tabs + Search */}
        <GlassCard className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
            <PillTabs tabs={filteredTabs} active={tab} onChange={setTab} />
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2">
              <Search className="h-4 w-4 text-[color:var(--text-secondary)]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search tabs…"
                className="bg-transparent outline-none text-sm text-[color:var(--text-primary)] placeholder:text-[color:var(--text-secondary)]/70 w-64 max-w-full"
              />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Content */}
      <div className="relative z-10 mt-8 grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          {/* GENERAL */}
          {tab === "general" ? (
            <>
              <GlassCard className="p-6">
                <SectionTitle icon={Building2} title="Store Profile" desc="Website + admin me show hoga." />
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field icon={Building2} label="Store Name" value={data.storeName} onChange={(e) => update("storeName", e.target.value)} />
                  <Field icon={BadgePercent} label="Tagline" value={data.brandTagline} onChange={(e) => update("brandTagline", e.target.value)} />
                  <Field icon={Globe} label="Website" value={data.website} error={errors.website} onChange={(e) => update("website", e.target.value)} />
                  <Field icon={Link2} label="Google Map Link" value={data.googleMapLink} error={errors.googleMapLink} onChange={(e) => update("googleMapLink", e.target.value)} />
                  <Field icon={Mail} label="Admin Email" value={data.email} error={errors.email} onChange={(e) => update("email", e.target.value)} />
                  <Field icon={Mail} label="Support Email" value={data.supportEmail} error={errors.supportEmail} onChange={(e) => update("supportEmail", e.target.value)} />
                  <Field icon={Phone} label="Support Phone" value={data.phone} error={errors.phone} onChange={(e) => update("phone", e.target.value)} />
                  <Field icon={Phone} label="WhatsApp" value={data.whatsapp} error={errors.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} />
                </div>

                <div className="mt-5">
                  <TextArea icon={MapPin} label="Address" value={data.address} onChange={(e) => update("address", e.target.value)} />
                </div>

                <Divider />

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Select
                    label="Currency"
                    value={data.currency}
                    onChange={(v) => update("currency", v)}
                    options={[
                      { label: "INR (₹)", value: "INR" },
                      { label: "USD ($)", value: "USD" },
                      { label: "EUR (€)", value: "EUR" },
                      { label: "GBP (£)", value: "GBP" },
                    ]}
                  />
                  <Select
                    label="Locale"
                    value={data.locale}
                    onChange={(v) => update("locale", v)}
                    options={[
                      { label: "India (en-IN)", value: "en-IN" },
                      { label: "US (en-US)", value: "en-US" },
                      { label: "UK (en-GB)", value: "en-GB" },
                      { label: "Hindi (hi-IN)", value: "hi-IN" },
                    ]}
                  />
                  <Select
                    label="Timezone"
                    value={data.timezone}
                    onChange={(v) => update("timezone", v)}
                    options={["Asia/Kolkata", "Asia/Dubai", "Europe/London", "America/New_York", "Asia/Singapore"]}
                  />
                  <Select
                    label="Date format"
                    value={data.dateFormat}
                    onChange={(v) => update("dateFormat", v)}
                    options={["DD MMM YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]}
                  />
                </div>

                <div className="mt-6">
                  <TextArea icon={FileText} label="Admin Notes" value={data.notes} onChange={(e) => update("notes", e.target.value)} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <SectionTitle icon={Languages} title="Social Links" desc="Footer/contact me show." />
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field icon={Globe} label="Instagram" value={data.social.instagram} onChange={(e) => update("social.instagram", e.target.value)} />
                  <Field icon={Globe} label="Facebook" value={data.social.facebook} onChange={(e) => update("social.facebook", e.target.value)} />
                  <Field icon={Globe} label="YouTube" value={data.social.youtube} onChange={(e) => update("social.youtube", e.target.value)} />
                  <Field icon={Globe} label="X / Twitter" value={data.social.twitter} onChange={(e) => update("social.twitter", e.target.value)} />
                </div>
              </GlassCard>
            </>
          ) : null}

          {/* BRANDING */}
          {tab === "branding" ? (
            <>
              <GlassCard className="p-6">
                <SectionTitle icon={Palette} title="Theme & Colors" desc="Instant preview + DB save" />
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Select
                    label="Theme mode"
                    value={data.themeMode}
                    onChange={(v) => update("themeMode", v)}
                    options={[
                      { label: "System", value: "system" },
                      { label: "Light", value: "light" },
                      { label: "Dark", value: "dark" },
                    ]}
                  />

                  <Field
                    icon={Paintbrush}
                    label="Corner radius (px)"
                    type="number"
                    value={data.brand.radius}
                    onChange={(e) => update("brand.radius", Number(e.target.value))}
                  />

                  <Field
                    icon={Palette}
                    label="Primary"
                    value={data.brand.primary}
                    onChange={(e) => update("brand.primary", e.target.value)}
                    right={<input type="color" value={data.brand.primary} onChange={(e) => update("brand.primary", e.target.value)} className="h-7 w-10 bg-transparent" />}
                  />

                  <Field
                    icon={Palette}
                    label="Secondary"
                    value={data.brand.secondary}
                    onChange={(e) => update("brand.secondary", e.target.value)}
                    right={<input type="color" value={data.brand.secondary} onChange={(e) => update("brand.secondary", e.target.value)} className="h-7 w-10 bg-transparent" />}
                  />

                  <Field
                    icon={Palette}
                    label="Accent"
                    value={data.brand.accent}
                    onChange={(e) => update("brand.accent", e.target.value)}
                    right={<input type="color" value={data.brand.accent} onChange={(e) => update("brand.accent", e.target.value)} className="h-7 w-10 bg-transparent" />}
                  />

                  <Field icon={FileText} label="Heading font" value={data.brand.fontHeading} onChange={(e) => update("brand.fontHeading", e.target.value)} />
                  <Field icon={FileText} label="Body font" value={data.brand.fontBody} onChange={(e) => update("brand.fontBody", e.target.value)} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <SectionTitle icon={Upload} title="Logo & Watermark" desc="Logo URL stored in DB" />

                <div className="mt-6 flex items-center gap-4">
                  <div className="h-20 w-20 rounded-2xl border border-white/10 bg-white/10 overflow-hidden grid place-items-center">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-xs text-[color:var(--text-secondary)]">No Logo</span>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="text-sm font-medium text-[color:var(--text-primary)]">Logo</div>
                    <div className="text-xs text-[color:var(--text-secondary)] mt-1">PNG/JPG. Recommended 512×512</div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition cursor-pointer text-[color:var(--text-primary)]">
                        <Upload className="h-4 w-4" />
                        Upload
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogo} />
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setLogoPreview("");
                          update("logo.url", "");
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)]"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                <Divider />

                <div className="mt-6 space-y-5">
                  <Toggle value={data.watermark.enabled} onChange={(v) => update("watermark.enabled", v)} label="Enable watermark overlay" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field icon={FileText} label="Watermark text" value={data.watermark.text} onChange={(e) => update("watermark.text", e.target.value)} />
                    <Field
                      icon={Paintbrush}
                      type="number"
                      label="Opacity (0.01–0.30)"
                      value={data.watermark.opacity}
                      error={errors.watermarkOpacity}
                      onChange={(e) => update("watermark.opacity", Number(e.target.value))}
                    />
                  </div>
                </div>
              </GlassCard>
            </>
          ) : null}

          {/* ORDERS */}
          {tab === "orders" ? (
            <>
              <GlassCard className="p-6">
                <SectionTitle icon={Truck} title="Orders" desc="COD + returns + invoice rules" />
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field icon={FileText} label="Order prefix" value={data.orders.orderPrefix} onChange={(e) => update("orders.orderPrefix", e.target.value)} />
                  <Field icon={FileText} label="Invoice prefix" value={data.orders.invoicePrefix} onChange={(e) => update("orders.invoicePrefix", e.target.value)} />
                </div>

                <div className="mt-6 space-y-5">
                  <Toggle value={data.orders.autoInvoice} onChange={(v) => update("orders.autoInvoice", v)} label="Auto-generate invoice on paid" />
                  <Toggle value={data.orders.autoConfirmPaidOrders} onChange={(v) => update("orders.autoConfirmPaidOrders", v)} label="Auto-confirm paid orders" />
                  <Toggle value={data.orders.allowCOD} onChange={(v) => update("orders.allowCOD", v)} label="Enable COD" />
                  <Toggle value={data.orders.allowReturns} onChange={(v) => update("orders.allowReturns", v)} label="Allow returns" />

                  <Field
                    icon={RefreshCcw}
                    type="number"
                    label="Return window (days)"
                    value={data.orders.returnWindowDays}
                    error={errors.returnWindowDays}
                    onChange={(e) => update("orders.returnWindowDays", Number(e.target.value))}
                  />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <SectionTitle icon={Database} title="Inventory" desc="Low stock threshold" />
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field
                    icon={AlertTriangle}
                    type="number"
                    label="Low stock threshold"
                    value={data.inventory.lowStockThreshold}
                    error={errors.lowStockThreshold}
                    onChange={(e) => update("inventory.lowStockThreshold", Number(e.target.value))}
                  />
                </div>

                <div className="mt-6 space-y-5">
                  <Toggle value={data.inventory.autoSKU} onChange={(v) => update("inventory.autoSKU", v)} label="Auto SKU" />
                  <Toggle value={data.inventory.allowBackorders} onChange={(v) => update("inventory.allowBackorders", v)} label="Allow backorders" />
                  <Toggle value={data.inventory.showOutOfStock} onChange={(v) => update("inventory.showOutOfStock", v)} label="Show out-of-stock products" />
                </div>
              </GlassCard>
            </>
          ) : null}

          {/* PAYMENTS */}
          {tab === "payments" ? (
            <GlassCard className="p-6">
              <SectionTitle icon={CreditCard} title="Payments & Shipping" desc="Provider switch + COD rules from settings" />

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <Select
                  label="Payment provider"
                  value={data.payments.provider}
                  onChange={(v) => update("payments.provider", v)}
                  options={[
                    { label: "Razorpay", value: "razorpay" },
                    { label: "Stripe", value: "stripe" },
                    { label: "PayPal", value: "paypal" },
                    { label: "Manual / Offline", value: "manual" },
                  ]}
                />

                <Field icon={FileText} label="UPI ID" value={data.payments.upiId} onChange={(e) => update("payments.upiId", e.target.value)} />
              </div>

              <Divider />

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field icon={KeyRound} label="Razorpay Key ID" value={data.payments.razorpayKeyId} onChange={(e) => update("payments.razorpayKeyId", e.target.value)} />
                <Field icon={KeyRound} label="Stripe Publishable Key" value={data.payments.stripePublishableKey} onChange={(e) => update("payments.stripePublishableKey", e.target.value)} />
                <Field icon={KeyRound} label="PayPal Client ID" value={data.payments.paypalClientId} onChange={(e) => update("payments.paypalClientId", e.target.value)} />
              </div>

              <div className="mt-6">
                <TextArea
                  icon={FileText}
                  label="Manual payment instructions"
                  value={data.payments.manualPaymentInstructions}
                  onChange={(e) => update("payments.manualPaymentInstructions", e.target.value)}
                />
              </div>

              <Divider />

              <div className="mt-6 space-y-5">
                <Toggle value={data.payments.gstEnabled} onChange={(v) => update("payments.gstEnabled", v)} label="Enable GST" />
                <Field icon={FileText} label="GSTIN" value={data.payments.gstin} error={errors.gstin} onChange={(e) => update("payments.gstin", e.target.value)} />
              </div>
            </GlassCard>
          ) : null}

          {/* NOTIFICATIONS */}
          {tab === "notifications" ? (
            <GlassCard className="p-6">
              <SectionTitle icon={Bell} title="Notifications" desc="Toggles only (backend integration later)" />
              <div className="mt-6 space-y-5">
                <Toggle value={data.notifications.orderAlerts} onChange={(v) => update("notifications.orderAlerts", v)} label="New order alerts" />
                <Toggle value={data.notifications.lowStockAlerts} onChange={(v) => update("notifications.lowStockAlerts", v)} label="Low stock alerts" />
                <Toggle value={data.notifications.dailySummary} onChange={(v) => update("notifications.dailySummary", v)} label="Daily summary" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field icon={Bell} type="time" label="Summary time" value={data.notifications.summaryTime} onChange={(e) => update("notifications.summaryTime", e.target.value)} />

                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                    <div className="text-sm font-medium text-[color:var(--text-primary)] mb-2">Channels</div>
                    <div className="space-y-3">
                      <Toggle value={data.notifications.emailEnabled} onChange={(v) => update("notifications.emailEnabled", v)} label="Email" />
                      <Toggle value={data.notifications.whatsappEnabled} onChange={(v) => update("notifications.whatsappEnabled", v)} label="WhatsApp" />
                      <Toggle value={data.notifications.smsEnabled} onChange={(v) => update("notifications.smsEnabled", v)} label="SMS" />
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          ) : null}

          {/* SEO */}
          {tab === "seo" ? (
            <GlassCard className="p-6">
              <SectionTitle icon={Search} title="SEO" desc="Meta title/desc/keywords from DB" />
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field icon={Globe} label="Site title" value={data.seo.siteTitle} onChange={(e) => update("seo.siteTitle", e.target.value)} />
                <Field icon={Upload} label="OG Image URL" value={data.seo.ogImageUrl} onChange={(e) => update("seo.ogImageUrl", e.target.value)} />
              </div>

              <div className="mt-5">
                <TextArea icon={FileText} label="Meta description" value={data.seo.metaDescription} onChange={(e) => update("seo.metaDescription", e.target.value)} />
              </div>

              <div className="mt-5">
                <TextArea icon={FileText} label="Keywords" value={data.seo.keywords} onChange={(e) => update("seo.keywords", e.target.value)} />
              </div>

              <div className="mt-6">
                <Toggle value={data.seo.indexable} onChange={(v) => update("seo.indexable", v)} label="Allow indexing" />
              </div>
            </GlassCard>
          ) : null}

          {/* POLICIES */}
          {tab === "policies" ? (
            <GlassCard className="p-6">
              <SectionTitle icon={FileText} title="Policies" desc="Privacy / refund / terms" />
              <div className="mt-6 space-y-5">
                <TextArea icon={FileText} label="Privacy Policy" value={data.policies.privacyPolicy} onChange={(e) => update("policies.privacyPolicy", e.target.value)} />
                <TextArea icon={FileText} label="Refund Policy" value={data.policies.refundPolicy} onChange={(e) => update("policies.refundPolicy", e.target.value)} />
                <TextArea icon={FileText} label="Terms & Conditions" value={data.policies.terms} onChange={(e) => update("policies.terms", e.target.value)} />
              </div>
            </GlassCard>
          ) : null}

          {/* SECURITY */}
          {tab === "security" ? (
            <GlassCard className="p-6">
              <SectionTitle icon={Shield} title="Security & Maintenance" desc="Maintenance mode DB controlled" />
              <div className="mt-6 space-y-5">
                <Toggle value={data.security.twoFA} onChange={(v) => update("security.twoFA", v)} label="2FA (flag)" />
                <Toggle value={data.security.requireStrongPasswords} onChange={(v) => update("security.requireStrongPasswords", v)} label="Strong passwords" />
                <Toggle value={data.security.allowMultipleSessions} onChange={(v) => update("security.allowMultipleSessions", v)} label="Allow multiple sessions" />

                <Field
                  icon={TimerReset}
                  type="number"
                  label="Session timeout (min)"
                  value={data.security.sessionTimeoutMin}
                  error={errors.sessionTimeoutMin}
                  onChange={(e) => update("security.sessionTimeoutMin", Number(e.target.value))}
                />

                <Divider />

                <Toggle value={data.security.maintenanceMode} onChange={(v) => update("security.maintenanceMode", v)} label="Maintenance mode" />
                <TextArea
                  icon={FileText}
                  label="Maintenance message"
                  value={data.security.maintenanceMessage}
                  onChange={(e) => update("security.maintenanceMessage", e.target.value)}
                />

                <div className="border border-white/10 bg-white/10 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-[color:var(--text-primary)] font-medium">
                    <KeyRound className="h-4 w-4" />
                    Change Admin Password
                  </div>
                  <div className="text-sm text-[color:var(--text-secondary)] mt-1">Auth page/modal se connect karna hai.</div>
                  <button
                    type="button"
                    onClick={() => alert("Connect: open change password modal")}
                    className="mt-4 px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
                  >
                    <KeyRound className="h-5 w-5" />
                    Change Password
                  </button>
                </div>
              </div>
            </GlassCard>
          ) : null}

          {/* ACCESS */}
          {tab === "access" ? (
            <GlassCard className="p-6">
              <SectionTitle icon={Users} title="Access & Roles" desc="Lists DB me save" />
              <div className="mt-6 space-y-6">
                <ListEditor label="Admin emails" values={data.roles.adminEmails} onChange={(v) => update("roles.adminEmails", v)} placeholder="admin@example.com" />
                <ListEditor label="Staff emails" values={data.roles.staffEmails} onChange={(v) => update("roles.staffEmails", v)} placeholder="staff@example.com" />
                <ListEditor label="Viewer emails" values={data.roles.viewerEmails} onChange={(v) => update("roles.viewerEmails", v)} placeholder="viewer@example.com" />
              </div>
            </GlassCard>
          ) : null}

          {/* BACKUP */}
          {tab === "backup" ? (
            <GlassCard className="p-6">
              <SectionTitle icon={Database} title="Backup / Import / Export" desc="DB save + JSON export/import" />
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={exportJSON}
                  className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
                >
                  <Download className="h-5 w-5" />
                  Export JSON
                </button>

                <label className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2 cursor-pointer">
                  <Upload className="h-5 w-5" />
                  Import JSON
                  <input
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) importJSON(f);
                      e.target.value = "";
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={resetToDefaults}
                  className="px-5 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center gap-2"
                >
                  <RefreshCcw className="h-5 w-5" />
                  Load Defaults
                </button>
              </div>
            </GlassCard>
          ) : null}
        </div>

        {/* Sidebar */}
        <div className="space-y-6 relative z-10">
          <GlassCard className="p-6">
            <SectionTitle icon={LayoutDashboard} title="Quick Actions" desc="Save + jump" />
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={saveAll}
                disabled={!canSave}
                className={cn(
                  "w-full px-6 py-3 rounded-full border transition flex items-center justify-center gap-2",
                  canSave
                    ? "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 border-white/10 text-white shadow-[0_16px_40px_rgba(88,28,135,0.30)]"
                    : "bg-white/10 border-white/10 text-white/50 cursor-not-allowed"
                )}
              >
                {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button type="button" onClick={() => setTab("branding")} className="w-full px-6 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center justify-center gap-2">
                <Paintbrush className="h-5 w-5" />
                Branding
              </button>

              <button type="button" onClick={() => setTab("payments")} className="w-full px-6 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center justify-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payments
              </button>

              <button type="button" onClick={() => setTab("backup")} className="w-full px-6 py-3 rounded-full border bg-white/10 border-white/10 hover:bg-white/15 transition text-[color:var(--text-primary)] flex items-center justify-center gap-2">
                <Database className="h-5 w-5" />
                Backup
              </button>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <SectionTitle icon={Paintbrush} title="Live Preview" desc="Current flags" />
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-[color:var(--text-secondary)]">Theme</div>
                <div className="flex items-center gap-2">
                  {data.themeMode === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  <span className="text-sm text-[color:var(--text-primary)] capitalize">{data.themeMode}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-[color:var(--text-secondary)]">Maintenance</div>
                {data.security.maintenanceMode ? <Badge tone="danger">ON</Badge> : <Badge tone="success">OFF</Badge>}
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-[color:var(--text-secondary)]">Payment</div>
                <Badge tone="info">{String(data.payments.provider).toUpperCase()}</Badge>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </main>
  );
}

/** deep merge defaults + saved */
function deepMerge(base, patch) {
  if (Array.isArray(base)) return Array.isArray(patch) ? patch : base;
  if (typeof base !== "object" || base === null) return patch ?? base;
  const out = { ...base };
  for (const k of Object.keys(patch || {})) {
    if (k in base) out[k] = deepMerge(base[k], patch[k]);
    else out[k] = patch[k];
  }
  return out;
}