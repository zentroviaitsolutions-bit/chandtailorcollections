import { supabaseAdmin } from "@/lib/supabaseServer"

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401 }
      )
    }

    // Verify token and get user
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)
    if (userError || !user) throw new Error("Invalid token")

    // Get user's cart
    const { data, error } = await supabaseAdmin
      .from("carts")
      .select("*")
      .eq("user_id", user.id)
      .single()

    return new Response(JSON.stringify({ success: true, data }), { status: 200 })
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 500 }
    )
  }
}

export async function POST(req) {
  try {
    const body = await req.json()
    const { user_id, items } = body

    if (!user_id) {
      return new Response(
        JSON.stringify({ success: false, error: "user_id required" }),
        { status: 400 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from("carts")
      .upsert(
        { user_id, items, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      )
      .select()

    if (error) throw error

    return new Response(JSON.stringify({ success: true, data }), { status: 200 })
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 500 }
    )
  }
}

export async function DELETE(req) {
  try {
    const body = await req.json()
    const { user_id } = body

    if (!user_id) {
      return new Response(
        JSON.stringify({ success: false, error: "user_id required" }),
        { status: 400 }
      )
    }

    const { error } = await supabaseAdmin
      .from("carts")
      .delete()
      .eq("user_id", user_id)

    if (error) throw error

    return new Response(JSON.stringify({ success: true }), { status: 200 })
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 500 }
    )
  }
}
