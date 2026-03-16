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

    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)
    if (userError || !user) throw new Error("Invalid token")

    const { data, error } = await supabaseAdmin
      .from("customizations")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error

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
    const { user_id, product_id, options, measurements, price, due_date } = body

    if (!user_id || !product_id || !price) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required fields" }),
        { status: 400 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from("customizations")
      .insert([
        {
          user_id,
          product_id,
          options,
          measurements,
          price,
          due_date,
          status: "pending"
        }
      ])
      .select()

    if (error) throw error

    return new Response(JSON.stringify({ success: true, data: data[0] }), {
      status: 201
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 500 }
    )
  }
}
