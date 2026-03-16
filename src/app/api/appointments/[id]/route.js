import { supabaseAdmin } from "@/lib/supabaseServer"

export async function DELETE(req, { params }) {
  try {
    const { id } = params

    const { error } = await supabaseAdmin
      .from("appointments")
      .delete()
      .eq("id", id)

    if (error) throw error

    return new Response(JSON.stringify({ success: true }), { status: 200 })
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 500 }
    )
  }
}
