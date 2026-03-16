"use client"

import { createContext, useContext, useEffect, useState } from "react"
import supabase from "@/lib/supabaseClient"

const SettingsContext = createContext(null)

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSettings = async () => {
      const { data, error } = await supabase
        .from("admin_settings")
        .select("data")
        .eq("setting_key", "main")
        .single()

      if (!error) {
        setSettings(data?.data)
      }

      setLoading(false)
    }

    loadSettings()
  }, [])

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSiteSettings() {
  return useContext(SettingsContext)
}