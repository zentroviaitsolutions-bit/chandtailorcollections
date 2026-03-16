import { createClient } from "@supabase/supabase-js"

// Server-side Supabase instance — use for secure server actions.
// Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment (not public).
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export default supabaseAdmin
