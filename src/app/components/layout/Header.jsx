"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Moon,
  Sun,
  Menu,
  X,
  ShoppingCart,
  Heart,
  LogOut,
  ChevronDown,
  User,
  Shield,
  LayoutDashboard,
  Package,
  ClipboardList,
  ShoppingBag,
  Settings
} from "lucide-react"

import { useShop } from "@/context/ShopContext"
import { useAuth } from "@/context/AuthContext"
import { useSiteSettings } from "@/context/SiteSettingsContext"

function getInitials(email = "") {
  const base = (email || "U").split("@")[0]
  return base.slice(0, 2).toUpperCase()
}

export default function Header() {

  const { settings } = useSiteSettings()

  const [darkMode, setDarkMode] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [cartAnimate, setCartAnimate] = useState(false)

  const { cart, wishlist } = useShop()
  const { user, isAdmin, signOut } = useAuth()

  const menuRef = useRef(null)

  const email = user?.email || ""

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    email.split("@")[0] ||
    "User"

  const avatarUrl = useMemo(() => {
    return (
      user?.user_metadata?.avatar_url ||
      user?.user_metadata?.picture ||
      user?.user_metadata?.photoURL ||
      ""
    )
  }, [user])

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark")
    else document.documentElement.classList.remove("dark")
  }, [darkMode])

  useEffect(() => {
    if (cart.length > 0) {
      setCartAnimate(true)
      const t = setTimeout(() => setCartAnimate(false), 400)
      return () => clearTimeout(t)
    }
  }, [cart])

  useEffect(() => {
    const onDown = (e) => {
      if (!menuRef.current) return
      if (!menuRef.current.contains(e.target)) setProfileOpen(false)
    }

    const onEsc = (e) => {
      if (e.key === "Escape") setProfileOpen(false)
    }

    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onEsc)

    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onEsc)
    }
  }, [])

  useEffect(() => {
    if (!user) setProfileOpen(false)
  }, [user])

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  return (
    <header className="sticky top-0 z-50 w-full bg-[var(--bg-header)] backdrop-blur-md border-b border-[var(--border-soft)] transition-colors duration-300">

      <div className="max-w-[1400px] mx-auto px-6 md:px-16 py-5 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" onClick={() => setMobileOpen(false)}>

          <Image
            src={settings?.logo?.url || "/logo.png"}
            alt={settings?.storeName || "Store"}
            width={110}
            height={40}
            priority
          />

        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-10 text-sm font-medium text-[var(--text-primary)]">

          <Link href="/" className="hover:text-[var(--accent)] transition">
            Home
          </Link>

          <Link href="/collections" className="hover:text-[var(--accent)] transition">
            Collections
          </Link>

          <Link href="/customize" className="hover:text-[var(--accent)] transition">
            Customize
          </Link>

          <Link href="/appointments" className="hover:text-[var(--accent)] transition">
            Appointments
          </Link>

          {user && !isAdmin && (
            <Link href="/orders" className="hover:text-[var(--accent)] transition inline-flex items-center gap-2">
              <ShoppingBag size={18} />
              My Orders
            </Link>
          )}

          {user && isAdmin && (
            <Link href="/admin" className="hover:text-[var(--accent)] transition inline-flex items-center gap-2">
              <Shield size={18} />
              Admin
            </Link>
          )}

        </nav>

        {/* Right Section */}
        <div className="flex items-center gap-6 text-[var(--text-primary)] relative">

          {/* Wishlist */}
          <Link href="/wishlist" className="relative hover:text-red-500 transition">
            <Heart size={22} />

            {wishlist.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link href="/cart" className="relative hover:text-[var(--accent)] transition">

            <ShoppingCart size={22} />

            {cartCount > 0 && (
              <span
                className={`absolute -top-2 -right-2 bg-[var(--accent)] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center transition-transform ${
                  cartAnimate ? "scale-125" : "scale-100"
                }`}
              >
                {cartCount}
              </span>
            )}

          </Link>

          {/* Profile dropdown */}
          <div className="relative hidden md:block" ref={menuRef}>

            {!user ? (

              <Link
                href="/login"
                className="hover:text-[var(--accent)] transition inline-flex items-center gap-2"
              >
                <User size={22} />
                <span className="hidden lg:block text-sm font-semibold">Login</span>
              </Link>

            ) : (

              <>
                <button
                  type="button"
                  onClick={() => setProfileOpen((s) => !s)}
                  className="hover:text-[var(--accent)] transition inline-flex items-center gap-2"
                >

                  {avatarUrl ? (

                    <img
                      src={avatarUrl}
                      alt="avatar"
                      className="h-9 w-9 rounded-full object-cover border border-[var(--border-soft)]"
                      referrerPolicy="no-referrer"
                    />

                  ) : (

                    <div className="h-9 w-9 rounded-full bg-[var(--accent)]/15 flex items-center justify-center font-bold text-[var(--accent)] text-xs">
                      {getInitials(email)}
                    </div>

                  )}

                  <span className="hidden lg:block text-sm font-semibold max-w-[140px] truncate">
                    {displayName}
                  </span>

                  <ChevronDown size={16} className="text-[var(--text-secondary)]" />

                </button>

                {profileOpen && (

                  <div className="absolute right-0 mt-3 w-72 bg-[var(--bg-header)] backdrop-blur-lg border border-[var(--border-soft)] rounded-2xl shadow-lg overflow-hidden text-sm">

                    <div className="px-4 py-3 border-b border-[var(--border-soft)]">

                      <p className="font-semibold text-[var(--text-primary)] truncate">
                        {displayName}
                      </p>

                      <p className="text-xs text-[var(--text-secondary)] truncate">
                        {email}
                      </p>

                      {isAdmin && (
                        <div className="mt-2 inline-flex items-center gap-2 text-xs bg-[var(--accent)]/15 text-[var(--accent)] px-2 py-1 rounded-lg font-bold">
                          <Shield size={14} />
                          ADMIN
                        </div>
                      )}

                    </div>

                    <div className="p-2">

                      {isAdmin ? (

                        <>
                          <Link href="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-[var(--bg)] transition">
                            <LayoutDashboard size={16} />
                            Dashboard
                          </Link>

                          <Link href="/admin/orders" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-[var(--bg)] transition">
                            <ClipboardList size={16} />
                            Orders
                          </Link>

                          <Link href="/admin/products" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-[var(--bg)] transition">
                            <Package size={16} />
                            Products
                          </Link>

                          <Link href="/admin/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-[var(--bg)] transition">
                            <Settings size={16} />
                            Settings
                          </Link>

                          <hr className="my-2 border-[var(--border-soft)]" />

                        </>
                      ) : (

                        <>
                          <Link href="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-[var(--bg)] transition">
                            <User size={16} />
                            Edit Profile
                          </Link>

                          <hr className="my-2 border-[var(--border-soft)]" />

                        </>
                      )}

                      <button
                        type="button"
                        onClick={async () => {
                          await signOut()
                          setProfileOpen(false)
                          setMobileOpen(false)
                        }}
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-red-500/10 text-red-600 transition"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>

                    </div>

                  </div>

                )}
              </>
            )}

          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="hover:text-[var(--accent)] transition"
          >
            {darkMode ? <Sun size={22} /> : <Moon size={22} />}
          </button>

          {/* Mobile Toggle */}
          <button
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

        </div>

      </div>

    </header>
  )
}