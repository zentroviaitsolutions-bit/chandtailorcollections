import { supabaseAdmin } from "@/lib/supabaseServer"

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)

    const category = searchParams.get("category")
    const id = searchParams.get("id")

    let query = supabaseAdmin.from("products").select("*")

    if (id) {
      query = query.eq("id", id)
    }

    if (category) {
      query = query.eq("category", category)
    }

    const { data, error } = await query

    if (error) throw error

    return new Response(
      JSON.stringify({
        success: true,
        data
      }),
      { status: 200 }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({
        success: false,
        error: err.message
      }),
      { status: 500 }
    )
  }
}

export async function POST(req) {
  try {
    const body = await req.json()

    const {
      name,
      slug,
      description,
      price,
      category,
      gallery,
      variants,
      is_customizable
    } = body

    const { data, error } = await supabaseAdmin
      .from("products")
      .insert([
        {
          name,
          slug,
          description,
          price,
          category,
          gallery,
          variants,
          is_customizable
        }
      ])
      .select()

    if (error) throw error

    return new Response(
      JSON.stringify({
        success: true,
        data
      }),
      { status: 201 }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({
        success: false,
        error: err.message
      }),
      { status: 500 }
    )
  }
}