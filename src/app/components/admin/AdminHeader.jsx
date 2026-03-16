"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Package,
  BarChart3,
  Settings,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function isActive(pathname, href) {
  if (!pathname) return false;
  if (href === "/admin") return pathname === "/admin";
  return pathname.startsWith(href);
}

function getIsDark() {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

function applyTheme(isDark) {
  const root = document.documentElement;
  if (isDark) root.classList.add("dark");
  else root.classList.remove("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  // notify pages to re-read CSS vars (chart text fix)
  window.dispatchEvent(new Event("themechange"));
}

export default function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();

  const [isDark, setIsDark] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    // keep same theme as user side (from localStorage if present)
    const saved = localStorage.getItem("theme");
    if (saved === "dark") applyTheme(true);
    if (saved === "light") applyTheme(false);
    setIsDark(getIsDark());
  }, []);

  const toggleTheme = () => {
    const next = !getIsDark();
    applyTheme(next);
    setIsDark(next);
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);

      // signOut from AuthContext (supabase)
      const res = await signOut?.();
      const error = res?.error;

      if (error) {
        alert(error.message || "Logout failed");
        return;
      }

      router.replace("/login");
    } catch (e) {
      alert(e?.message || "Logout failed");
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-black/20 backdrop-blur border-b border-white/10">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/admin" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-white/10 border border-white/10 grid place-items-center">
            <Moon className="text-amber-300 h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-semibold text-[color:var(--text-primary)]">Chand Tailor</div>
            <div className="text-xs text-[color:var(--text-secondary)]">Admin Panel</div>
          </div>
        </Link>

        {/* Nav (Desktop) */}
        <nav className="hidden md:flex items-center gap-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "relative px-4 py-2 rounded-full border flex items-center gap-2",
                  "bg-white/5 border-white/10 hover:bg-white/10 transition",
                  active
                    ? "text-[color:var(--text-primary)] border-white/20 bg-white/10"
                    : "text-[color:var(--text-primary)]/80 hover:text-[color:var(--text-primary)]",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{item.label}</span>

                {active && (
                  <span className="absolute left-3 right-3 -bottom-[6px] h-[3px] rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="h-10 w-10 rounded-2xl grid place-items-center border bg-white/10 border-white/10 hover:bg-white/15 transition"
            aria-label="Toggle theme"
            title="Toggle theme"
            type="button"
          >
            {isDark ? (
              <Sun className="h-5 w-5 text-amber-300" />
            ) : (
              <Moon className="h-5 w-5 text-white" />
            )}
          </button>

          {/* ✅ REAL LOGOUT */}
          <button
            className={[
              "px-4 py-2 rounded-full border bg-white/5 border-white/10",
              "text-[color:var(--text-primary)]/80 hover:text-[color:var(--text-primary)] hover:bg-white/10 transition",
              "flex items-center gap-2",
              logoutLoading ? "opacity-70 pointer-events-none" : "",
            ].join(" ")}
            onClick={handleLogout}
            type="button"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline text-sm font-medium">
              {logoutLoading ? "Logging out…" : "Logout"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}