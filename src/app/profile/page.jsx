"use client"

import { useEffect, useMemo, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import {
  Mail,
  Phone,
  MapPin,
  Edit3,
  Save,
  X,
  Camera,
  ShieldCheck,
  CalendarDays,
  Loader2,
  BadgeCheck,
  Info,
} from "lucide-react"

function getInitials(email = "") {
  const base = (email || "U").split("@")[0]
  return base.slice(0, 2).toUpperCase()
}

export default function ProfilePage() {
  const { user } = useAuth()
  const router = useRouter()

  const [profile, setProfile] = useState(null)
  const [editing, setEditing] = useState(false)

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [uploading, setUploading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState("")
  const [toast, setToast] = useState({ type: "", msg: "" }) // success | error

  const email = user?.email || ""

  const metaName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    email.split("@")[0] ||
    "User"

  // Gmail/Google DP is usually in `user_metadata.picture`
  const metaAvatar = useMemo(() => {
    return (
      user?.user_metadata?.avatar_url ||
      user?.user_metadata?.picture ||
      user?.user_metadata?.photoURL ||
      ""
    )
  }, [user])

  const avatarUrl = profile?.avatar_url || metaAvatar || avatarPreview || ""

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    fetchProfile()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  useEffect(() => {
    if (!toast?.msg) return
    const t = setTimeout(() => setToast({ type: "", msg: "" }), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const showSupabaseError = (prefix, err) => {
    console.error(prefix, err)
    console.error("message:", err?.message)
    console.error("details:", err?.details)
    console.error("hint:", err?.hint)
    console.error("code:", err?.code)
  }

  const fetchProfile = async () => {
    try {
      setLoading(true)

      const { data: authData, error: authErr } = await supabase.auth.getUser()
      if (authErr) throw authErr
      const authedUser = authData?.user
      if (!authedUser) {
        router.push("/login")
        return
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authedUser.id)
        .maybeSingle()

      if (!data && !error) {
        const { data: created, error: createErr } = await supabase
          .from("profiles")
          .upsert(
            {
              id: authedUser.id,
              full_name: metaName || "",
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          )
          .select()
          .single()

        if (createErr) throw createErr

        setProfile(created)
        const addr = created?.address || {}
        setFormData({
          full_name: created?.full_name || metaName || "",
          phone: created?.phone || "",
          address: addr?.street || "",
          city: addr?.city || "",
          state: addr?.state || "",
          pincode: addr?.pincode || "",
        })
        return
      }

      if (error) throw error

      setProfile(data)
      const addr = data?.address || {}
      setFormData({
        full_name: data?.full_name || metaName || "",
        phone: data?.phone || "",
        address: addr?.street || "",
        city: addr?.city || "",
        state: addr?.state || "",
        pincode: addr?.pincode || "",
      })
    } catch (err) {
      showSupabaseError("Error fetching profile:", err)
      setToast({
        type: "error",
        msg: err?.message || "Could not load your profile. Please refresh.",
      })
    } finally {
      setLoading(false)
    }
  }

  const uploadAvatarToStorage = async (authedUserId, file) => {
    const ext = file.name.split(".").pop() || "png"
    const safeExt = ext.toLowerCase().replace(/[^a-z0-9]/g, "") || "png"
    const filePath = `${authedUserId}/${Date.now()}.${safeExt}`

    const { error: uploadErr } = await supabase.storage.from("avatars").upload(filePath, file, {
      upsert: true,
      cacheControl: "3600",
      contentType: file.type,
    })
    if (uploadErr) throw uploadErr

    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath)
    const publicUrl = data?.publicUrl || ""
    if (!publicUrl) throw new Error("Could not get public URL for avatar.")
    return publicUrl
  }

  // Header DP update option (ONLY here)
  const onPickAvatar = async (e) => {
    try {
      const file = e.target.files?.[0]
      if (!file) return

      if (!file.type.startsWith("image/")) {
        setToast({ type: "error", msg: "Please select an image file." })
        return
      }
      if (file.size > 2 * 1024 * 1024) {
        setToast({ type: "error", msg: "Max 2MB image allowed." })
        return
      }

      const localUrl = URL.createObjectURL(file)
      setAvatarPreview(localUrl)

      setUploading(true)

      const { data: authData, error: authErr } = await supabase.auth.getUser()
      if (authErr) throw authErr
      const authedUser = authData?.user
      if (!authedUser) throw new Error("Not logged in")

      const publicUrl = await uploadAvatarToStorage(authedUser.id, file)

      const { error: upErr } = await supabase
        .from("profiles")
        .upsert(
          {
            id: authedUser.id,
            avatar_url: publicUrl,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
      if (upErr) throw upErr

      setToast({ type: "success", msg: "Profile photo updated!" })

      try {
        URL.revokeObjectURL(localUrl)
      } catch {}

      setAvatarPreview("")
      await fetchProfile()
    } catch (err) {
      showSupabaseError("Error uploading avatar:", err)
      setToast({ type: "error", msg: err?.message || "Failed to update photo." })
    } finally {
      setUploading(false)
      if (e?.target) e.target.value = ""
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const { data: authData, error: authErr } = await supabase.auth.getUser()
      if (authErr) throw authErr
      const authedUser = authData?.user
      if (!authedUser) throw new Error("Not logged in")

      const pin = (formData.pincode || "").trim()
      if (pin && !/^\d{6}$/.test(pin)) {
        setToast({ type: "error", msg: "Pincode must be 6 digits." })
        return
      }

      const payload = {
        id: authedUser.id,
        full_name: (formData.full_name || "").trim(),
        phone: (formData.phone || "").trim(),
        address: {
          street: (formData.address || "").trim(),
          city: (formData.city || "").trim(),
          state: (formData.state || "").trim(),
          pincode: pin,
        },
        updated_at: new Date().toISOString(),
      }

      const { error } = await supabase.from("profiles").upsert(payload, { onConflict: "id" })
      if (error) throw error

      setToast({ type: "success", msg: "Profile saved successfully!" })
      setEditing(false)
      await fetchProfile()
    } catch (err) {
      showSupabaseError("Error updating profile:", err)
      setToast({ type: "error", msg: err?.message || "Error updating profile." })
    } finally {
      setSaving(false)
    }
  }

  const onCancel = () => {
    setEditing(false)
    const addr = profile?.address || {}
    setFormData({
      full_name: profile?.full_name || metaName || "",
      phone: profile?.phone || "",
      address: addr?.street || "",
      city: addr?.city || "",
      state: addr?.state || "",
      pincode: addr?.pincode || "",
    })
  }

  const completeness = useMemo(() => {
    const keys = ["full_name", "phone", "address", "city", "state", "pincode"]
    const filled = keys.filter((k) => (formData?.[k] || "").trim().length > 0).length
    return Math.round((filled / keys.length) * 100)
  }, [formData])

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-IN")
    : "—"

  if (!user) return null

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[var(--bg)]">
      <div className="mx-auto max-w-6xl px-6 md:px-16 py-12">
        {/* HEADER: DP first -> Profile text -> completion card */}
        <div className="relative overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)]">
          {/* subtle premium gradient layer */}
          <div className="pointer-events-none absolute inset-0 opacity-60">
            <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--accent)]/15 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[var(--accent)]/10 blur-3xl" />
          </div>

          <div className="relative p-7 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            {/* Left block: ONLY DP first then Profile + text */}
            <div className="min-w-0 flex items-center gap-4">
              {/* DP (with update option) */}
              <div className="relative shrink-0">
                <div className="absolute -inset-1 rounded-3xl bg-[var(--accent)]/20 blur-md" />
                <div className="relative h-16 w-16 rounded-3xl overflow-hidden border border-[var(--border-soft)] bg-[var(--bg)]">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt="profile"
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center font-extrabold text-[var(--accent)] bg-[var(--accent)]/10">
                      {getInitials(email)}
                    </div>
                  )}
                </div>

                {/* DP update button (ONLY here) */}
                <label
                  className={`absolute -bottom-2 -right-2 cursor-pointer rounded-full bg-[var(--accent)] text-white p-2 shadow hover:opacity-95 transition ${
                    uploading ? "opacity-70 pointer-events-none" : ""
                  }`}
                  title="Change photo"
                >
                  <Camera size={16} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onPickAvatar}
                    disabled={uploading}
                  />
                </label>
              </div>

              {/* Text */}
              <div className="min-w-0">
                <h1 className="text-3xl md:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
                  Profile
                </h1>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Update your details for faster checkout & delivery.
                </p>
                {uploading ? (
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">Uploading photo...</p>
                ) : null}
              </div>
            </div>

            {/* Right: Profile completion */}
            <div className="w-full md:w-[320px] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Profile completion</p>
                <span className="text-sm font-extrabold text-[var(--accent)]">{completeness}%</span>
              </div>

              <div className="mt-3 h-2 rounded-full bg-[var(--border-soft)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] rounded-full transition-all"
                  style={{ width: `${completeness}%` }}
                />
              </div>

              <p className="mt-3 text-xs text-[var(--text-secondary)]">
                Complete your profile to get a smoother delivery experience.
              </p>
            </div>
          </div>
        </div>

        {/* Toast */}
        {toast?.msg ? (
          <div
            className={`mt-6 px-4 py-3 rounded-2xl text-sm border flex items-start gap-2 ${
              toast.type === "success"
                ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                : "bg-red-100 border-red-400 text-red-700"
            }`}
          >
            <Info size={16} className="mt-0.5" />
            <span>{toast.msg}</span>
          </div>
        ) : null}

        {/* Loading */}
        {loading ? (
          <div className="mt-8 bg-[var(--bg-header)] border border-[var(--border-soft)] rounded-3xl p-7">
            <div className="flex items-center gap-3 text-[var(--text-secondary)]">
              <Loader2 className="animate-spin" size={18} />
              Loading your profile...
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column: Identity */}
            <div className="lg:col-span-1 space-y-6">
              {/* Identity card (✅ dp update option removed from down) */}
              <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    {/* DP shown but NO update button here */}
                    <div className="relative">
                      {avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarUrl}
                          alt="profile"
                          className="h-16 w-16 rounded-2xl object-cover border border-[var(--border-soft)]"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-2xl bg-[var(--accent)]/15 flex items-center justify-center font-extrabold text-[var(--accent)]">
                          {getInitials(email)}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-lg font-extrabold text-[var(--text-primary)] truncate">
                          {profile?.full_name || metaName || "User"}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] px-2 py-0.5 text-xs font-extrabold">
                          <BadgeCheck size={14} />
                          Verified
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-[var(--text-secondary)] truncate">{email}</p>
                    </div>
                  </div>

                  {!editing && (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="shrink-0 inline-flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg)] transition"
                    >
                      <Edit3 size={16} />
                      Edit
                    </button>
                  )}
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] px-4 py-3">
                    <Mail size={16} className="text-[var(--accent)]" />
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--text-secondary)]">Email</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] px-4 py-3">
                    <Phone size={16} className="text-[var(--accent)]" />
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--text-secondary)]">Phone</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {profile?.phone || "Not set"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] px-4 py-3">
                    <MapPin size={16} className="text-[var(--accent)]" />
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--text-secondary)]">Address</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {profile?.address?.street || "Not set"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-4">
                    <p className="text-xs text-[var(--text-secondary)] inline-flex items-center gap-2">
                      <ShieldCheck size={14} className="text-[var(--accent)]" />
                      Role
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-[var(--text-primary)]">
                      {profile?.role || "Customer"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-4">
                    <p className="text-xs text-[var(--text-secondary)] inline-flex items-center gap-2">
                      <CalendarDays size={14} className="text-[var(--accent)]" />
                      Member since
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-[var(--text-primary)]">
                      {memberSince}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tip card */}
              <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] p-6">
                <p className="text-sm font-extrabold text-[var(--text-primary)]">Pro tip</p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Use a clear square photo and add your full address for smooth delivery updates.
                </p>
              </div>
            </div>

            {/* Right column: Editable form */}
            <div className="lg:col-span-2">
              <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-header)] p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl md:text-2xl font-extrabold text-[var(--text-primary)]">
                      Personal details
                    </h2>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      Keep your phone and address updated for order & delivery communication.
                    </p>
                  </div>

                  {editing ? (
                    <button
                      type="button"
                      onClick={onCancel}
                      disabled={saving}
                      className="hidden md:inline-flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:opacity-95 transition disabled:opacity-50"
                    >
                      <X size={16} />
                      Cancel edit
                    </button>
                  ) : (
                    <div className="hidden md:block text-xs text-[var(--text-secondary)]">
                      Click <span className="font-extrabold text-[var(--text-primary)]">Edit</span>{" "}
                      to update
                    </div>
                  )}
                </div>

                {!editing ? (
                  <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-5">
                      <p className="text-xs text-[var(--text-secondary)]">Full name</p>
                      <p className="mt-2 text-[var(--text-primary)] font-extrabold">
                        {profile?.full_name || "Not set"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-5">
                      <p className="text-xs text-[var(--text-secondary)]">Phone</p>
                      <p className="mt-2 text-[var(--text-primary)] font-extrabold">
                        {profile?.phone || "Not set"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-5 md:col-span-2">
                      <p className="text-xs text-[var(--text-secondary)]">Address</p>
                      <p className="mt-2 text-[var(--text-primary)] font-extrabold">
                        {profile?.address?.street || "Not set"}
                      </p>

                      {(profile?.address?.city ||
                        profile?.address?.state ||
                        profile?.address?.pincode) && (
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">
                          {[profile?.address?.city, profile?.address?.state, profile?.address?.pincode]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-5">
                      <p className="text-xs text-[var(--text-secondary)]">City</p>
                      <p className="mt-2 text-[var(--text-primary)] font-extrabold">
                        {profile?.address?.city || "Not set"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-5">
                      <p className="text-xs text-[var(--text-secondary)]">State</p>
                      <p className="mt-2 text-[var(--text-primary)] font-extrabold">
                        {profile?.address?.state || "Not set"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)] p-5 md:col-span-2">
                      <p className="text-xs text-[var(--text-secondary)]">Pincode</p>
                      <p className="mt-2 text-[var(--text-primary)] font-extrabold">
                        {profile?.address?.pincode || "Not set"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveProfile} className="mt-7 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold mb-2 text-[var(--text-primary)]">
                          Full name
                        </label>
                        <input
                          type="text"
                          value={formData.full_name}
                          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                          className="input w-full"
                          placeholder="Enter your full name"
                          disabled={saving}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-2 text-[var(--text-primary)]">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="input w-full"
                          placeholder="e.g. 9XXXXXXXXX"
                          disabled={saving}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold mb-2 text-[var(--text-primary)]">
                          Street address
                        </label>
                        <textarea
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="input w-full h-28"
                          placeholder="House no, street, area"
                          disabled={saving}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-2 text-[var(--text-primary)]">
                          City
                        </label>
                        <input
                          type="text"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="input w-full"
                          placeholder="City"
                          disabled={saving}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-2 text-[var(--text-primary)]">
                          State
                        </label>
                        <input
                          type="text"
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          className="input w-full"
                          placeholder="State"
                          disabled={saving}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold mb-2 text-[var(--text-primary)]">
                          Pincode
                        </label>
                        <input
                          type="text"
                          value={formData.pincode}
                          onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                          className="input w-full"
                          placeholder="6-digit pincode"
                          disabled={saving}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="animate-spin" size={18} />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save size={18} />
                            Save changes
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={onCancel}
                        disabled={saving}
                        className="btn-outline inline-flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <X size={18} />
                        Cancel
                      </button>
                    </div>

                    <p className="text-xs text-[var(--text-secondary)]">
                      Profile photo is stored securely. Recommended: square image under 2MB.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}