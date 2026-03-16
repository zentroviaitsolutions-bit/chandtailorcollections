"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { Lock, Users, Mail, Eye, EyeOff } from "lucide-react"

function GoogleMark({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303C33.657 32.657 29.19 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.939 6.053 29.697 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.651-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 16.108 19.01 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.939 6.053 29.697 4 24 4c-7.682 0-14.43 4.338-17.694 10.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.09 0 9.78-1.953 13.303-5.132l-6.141-5.194C29.11 35.275 26.695 36 24 36c-5.167 0-9.62-3.317-11.276-7.946l-6.52 5.023C9.426 39.556 16.23 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a11.98 11.98 0 0 1-4.141 5.674l.003-.002 6.141 5.194C36.87 39.19 44 34 44 24c0-1.341-.138-2.651-.389-3.917z"
      />
    </svg>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const { user, role, signIn, signUp, signInWithGoogle, resetPassword } = useAuth()

  const [loginType, setLoginType] = useState("user") // "user" | "admin"

  // email/password
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPass, setShowPass] = useState(false)

  // github-style mode
  const [mode, setMode] = useState("signin") // "signin" | "signup"

  // forgot password
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState("")

  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

  // ✅ ONLY 2 ADMINS
  const adminEmails = useMemo(
    () => ["admin@chandtailor.com", "ansarialtamas00121@gmail.com"].map((e) => e.toLowerCase()),
    []
  )

  const clearAlerts = () => {
    setError(null)
    setSuccess(null)
  }

  const redirectAfterLogin = () => {
    if (role === "admin") router.push("/admin")
    else router.push("/")
  }

  // show OAuth errors if redirected back with params
  useEffect(() => {
    const err = searchParams?.get("error")
    const desc = searchParams?.get("error_description")
    if (err) setError(desc ? decodeURIComponent(desc) : "Login failed. Please try again.")
  }, [searchParams])

  // ✅ Redirect based on role (fixes admin redirect)
  useEffect(() => {
    if (!user) return
    redirectAfterLogin()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, role])

  // Admin tab: signin only (no signup/forgot)
  useEffect(() => {
    if (loginType === "admin") {
      setMode("signin")
      setShowForgot(false)
      clearAlerts()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginType])

  const onGoogle = async () => {
    clearAlerts()
    setLoading(true)

    if (loginType === "admin") {
      setLoading(false)
      setError("Admin login is email/password only.")
      return
    }

    const { error } = await signInWithGoogle()
    if (error) {
      setLoading(false)
      setError(error.message)
    }
  }

  const onSubmitEmail = async (e) => {
    e.preventDefault()
    clearAlerts()
    setLoading(true)

    const cleanEmail = email.trim().toLowerCase()

    // enforce admin/user separation
    const isAdminEmail = adminEmails.includes(cleanEmail)

    if (loginType === "admin" && !isAdminEmail) {
      setLoading(false)
      setError("This email does not have admin access. Switch to User login.")
      return
    }
    if (loginType === "user" && isAdminEmail) {
      setLoading(false)
      setError("Admin accounts must use Admin tab. Switch to Admin.")
      return
    }

    if (mode === "signin") {
      const { error } = await signIn(cleanEmail, password)
      setLoading(false)
      if (error) setError(error.message)
      return
    }

    // signup (user only)
    if (loginType === "admin") {
      setLoading(false)
      setError("Admin sign-up is disabled.")
      return
    }

    const { error } = await signUp(cleanEmail, password)
    setLoading(false)

    if (error) setError(error.message)
    else {
      setSuccess("Account created. You can sign in now.")
      setMode("signin")
      setPassword("")
    }
  }

  const onForgot = async (e) => {
    e.preventDefault()
    clearAlerts()
    setLoading(true)

    if (loginType === "admin") {
      setLoading(false)
      setError("Admin reset is disabled here. Contact support.")
      return
    }

    const mail = (forgotEmail || "").trim().toLowerCase()
    if (!mail) {
      setLoading(false)
      setError("Enter your email address.")
      return
    }

    const { error } = await resetPassword(mail)
    setLoading(false)

    if (error) setError(error.message)
    else setSuccess("Reset email sent. Please check your inbox.")
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-14 bg-[var(--bg)] relative overflow-hidden">
      {/* Premium background accents */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[var(--accent)]/20 blur-3xl" />
        <div className="absolute -bottom-28 -right-28 h-80 w-80 rounded-full bg-[var(--accent)]/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.55),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06),transparent_55%)]" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-[var(--accent)]/15 flex items-center justify-center ring-1 ring-[var(--border-soft)] shadow-sm">
            <span className="font-extrabold tracking-tight text-[var(--accent)]">CT</span>
          </div>

          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
            {loginType === "user" ? "Sign in to Chand Tailor" : "Admin sign in"}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {loginType === "user"
              ? "Continue with Google or sign in with email."
              : "Admin access only. Email + password required."}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-4">
          <button
            type="button"
            onClick={() => {
              setLoginType("user")
              clearAlerts()
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition flex items-center justify-center gap-2 border ${
              loginType === "user"
                ? "bg-[var(--accent)] text-white border-transparent shadow-sm"
                : "bg-[var(--bg-header)] text-[var(--text-primary)] border-[var(--border-soft)] hover:bg-[var(--bg-header)]/80"
            }`}
          >
            <Users size={18} />
            User
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginType("admin")
              clearAlerts()
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition flex items-center justify-center gap-2 border ${
              loginType === "admin"
                ? "bg-[var(--accent)] text-white border-transparent shadow-sm"
                : "bg-[var(--bg-header)] text-[var(--text-primary)] border-[var(--border-soft)] hover:bg-[var(--bg-header)]/80"
            }`}
          >
            <Lock size={18} />
            Admin
          </button>
        </div>

        {/* Card */}
        <div className="bg-[var(--bg-header)]/80 backdrop-blur border border-[var(--border-soft)] rounded-2xl p-7 shadow-[0_12px_50px_rgba(0,0,0,0.10)]">
          {/* Alerts */}
          {error && (
            <div className="mb-4 bg-red-100/90 border border-red-400/60 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 bg-emerald-100/90 border border-emerald-300/70 text-emerald-900 px-4 py-3 rounded-xl text-sm">
              {success}
            </div>
          )}

          {/* Google first (user only) */}
          {loginType === "user" && (
            <>
              <button
                type="button"
                onClick={onGoogle}
                disabled={loading}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-white text-[#111] px-4 py-3 font-semibold hover:bg-white/95 transition disabled:opacity-50 flex items-center justify-center gap-3 shadow-sm"
              >
                <GoogleMark size={18} />
                <span>{loading ? "Redirecting..." : "Continue with Google"}</span>
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--border-soft)]" />
                <span className="text-xs text-[var(--text-secondary)] font-semibold">or</span>
                <div className="h-px flex-1 bg-[var(--border-soft)]" />
              </div>
            </>
          )}

          {/* Forgot password */}
          {showForgot ? (
            <form onSubmit={onForgot} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Email address
                </label>
                <input
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  type="email"
                  // ✅ placeholder fix: explicitly set placeholder color + avoid weird CSS overrides
                  placeholder="you@example.com"
                  className="w-full input placeholder:text-[var(--text-secondary)]/70"
                  disabled={loading}
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={loading} className="flex-1 btn-primary disabled:opacity-50">
                  {loading ? "Sending..." : "Send reset link"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(false)
                    clearAlerts()
                  }}
                  disabled={loading}
                  className="flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--text-primary)] text-white px-4 py-3 font-semibold hover:bg-[var(--text-primary)]/90 transition disabled:opacity-50"
                >
                  Back
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Email form */}
              <form onSubmit={onSubmitEmail} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                    Email address
                  </label>

                  {/* ✅ Placeholder issue usually happens because of bad global .input styles
                      Fix: enforce bg/text + placeholder styles directly on this input */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] pointer-events-none">
                      <Mail size={16} />
                    </span>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      placeholder="you@example.com"
                      disabled={loading}
                      autoComplete="email"
                      spellCheck={false}
                      inputMode="email"
                      className={[
                        "w-full pl-10 pr-3 py-3 rounded-xl border border-[var(--border-soft)]",
                        "bg-[var(--bg)]/60 text-[var(--text-primary)]",
                        "placeholder:text-[var(--text-secondary)]/70",
                        "focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-[var(--accent)]/40",
                        "transition",
                      ].join(" ")}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      type={showPass ? "text" : "password"}
                      placeholder="Enter your password"
                      disabled={loading}
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      className={[
                        "w-full pr-12 pl-3 py-3 rounded-xl border border-[var(--border-soft)]",
                        "bg-[var(--bg)]/60 text-[var(--text-primary)]",
                        "placeholder:text-[var(--text-secondary)]/70",
                        "focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-[var(--accent)]/40",
                        "transition",
                      ].join(" ")}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      aria-label={showPass ? "Hide password" : "Show password"}
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Forgot password (user only, sign in only) */}
                {loginType === "user" && mode === "signin" && (
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgot(true)
                        setForgotEmail(email)
                        clearAlerts()
                      }}
                      className="text-sm font-semibold text-[var(--accent)] hover:underline"
                    >
                      Forgot password?
                    </button>
                    <span className="text-xs text-[var(--text-secondary)]">Reset via email</span>
                  </div>
                )}

                <button type="submit" disabled={loading} className="w-full btn-primary disabled:opacity-50">
                  {loading
                    ? mode === "signin"
                      ? "Signing in..."
                      : "Creating..."
                    : mode === "signin"
                    ? "Sign in"
                    : "Create account"}
                </button>
              </form>

              {/* Switch mode (user only) */}
              {loginType !== "admin" && (
                <div className="mt-5 text-sm text-[var(--text-secondary)]">
                  {mode === "signin" ? (
                    <div className="flex items-center justify-center gap-2">
                      <span>New here?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setMode("signup")
                          clearAlerts()
                        }}
                        className="font-semibold text-[var(--accent)] hover:underline"
                      >
                        Create an account
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <span>Already have an account?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setMode("signin")
                          clearAlerts()
                        }}
                        className="font-semibold text-[var(--accent)] hover:underline"
                      >
                        Sign in
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          By continuing, you agree to our Terms and Privacy Policy.
        </p>
      </div>
    </div>
  )
}



