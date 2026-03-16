"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("user"); // user | admin
  const [loading, setLoading] = useState(true);

  // ✅ your admin emails (lowercase for safe matching)
  // useMemo so dependency doesn't recreate every render
  const ADMIN_EMAILS = useMemo(
    () => ["admin@chandtailor.com", "ansarialtamas00121@gmail.com"].map((e) => e.toLowerCase()),
    []
  );

  const computeRole = (u) => {
    const email = u?.email?.toLowerCase?.() || "";
    return email && ADMIN_EMAILS.includes(email) ? "admin" : "user";
  };

  useEffect(() => {
    let mounted = true;

    const syncFromSession = async () => {
      try {
        setLoading(true);

        // ✅ getSession -> session + user
        const { data, error } = await supabase.auth.getSession();
        if (!mounted) return;

        if (error) {
          setUser(null);
          setRole("user");
          setLoading(false);
          return;
        }

        const u = data?.session?.user ?? null;
        setUser(u);
        setRole(computeRole(u));
        setLoading(false);
      } catch {
        if (!mounted) return;
        setUser(null);
        setRole("user");
        setLoading(false);
      }
    };

    syncFromSession();

    // ✅ listen auth changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      setRole(computeRole(u));
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe?.();
    };
  }, [ADMIN_EMAILS]);

  // ---------- Auth helpers ----------

  // ✅ Sign Up (Email/Password)
  const signUp = async (email, password, fullName) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: fullName || "" },
      },
    });

    return { data, error };
  };

  // ✅ Sign In (Email/Password)
  const signIn = async (email, password) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    return { data, error };
  };

  // ✅ Google Login (OAuth)
  const signInWithGoogle = async () => {
    // window only exists on client
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/` : undefined;

    return await supabase.auth.signInWithOAuth({
      provider: "google",
      options: redirectTo ? { redirectTo } : undefined,
    });
  };

  // ✅ Phone OTP (Send)
  // phone format should be international like: +91XXXXXXXXXX
  const signInWithOtp = async (phone) => {
    const cleanPhone = (phone || "").trim();
    return await supabase.auth.signInWithOtp({ phone: cleanPhone });
  };

  // ✅ Phone OTP (Verify)
  const verifyOtp = async (phone, token) => {
    const cleanPhone = (phone || "").trim();
    const cleanToken = (token || "").trim();

    return await supabase.auth.verifyOtp({
      phone: cleanPhone,
      token: cleanToken,
      type: "sms",
    });
  };

  // ✅ Forgot Password (send reset email)
  const resetPassword = async (email) => {
    const cleanEmail = (email || "").trim().toLowerCase();
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/reset-password` : undefined;

    return await supabase.auth.resetPasswordForEmail(cleanEmail, redirectTo ? { redirectTo } : {});
  };

  // ✅ Update password (use on /reset-password page)
  const updatePassword = async (newPassword) => {
    return await supabase.auth.updateUser({ password: newPassword });
  };

  // ✅ Logout (with safe local state clear)
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    // even if error, clear local state to avoid stuck UI
    setUser(null);
    setRole("user");
    setLoading(false);

    return { error };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,

        // existing
        signUp,
        signIn,
        signOut,

        // Google + Phone OTP + Forgot
        signInWithGoogle,
        signInWithOtp,
        verifyOtp,
        resetPassword,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}