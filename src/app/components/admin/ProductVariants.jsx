"use client"

import { useState, useEffect } from "react"
import supabase from "@/lib/supabaseClient"

export default function ProductVariants({ productId }) {

  const [variants,setVariants] = useState([])
  const [form,setForm] = useState({
    size:"",
    color:"",
    fabric:"",
    price:"",
    stock:""
  })

  useEffect(()=>{
    loadVariants()
  },[productId])

  async function loadVariants(){

    const {data} = await supabase
      .from("product_variants")
      .select("*")
      .eq("product_id",productId)

    setVariants(data || [])
  }

  async function addVariant(){

    await supabase.from("product_variants").insert({
      product_id:productId,
      size:form.size,
      color:form.color,
      fabric:form.fabric,
      price:Number(form.price),
      stock:Number(form.stock)
    })

    setForm({
      size:"",
      color:"",
      fabric:"",
      price:"",
      stock:""
    })

    loadVariants()
  }

  return(

    <div className="mt-6 border p-5 rounded-lg">

      <h3 className="font-semibold mb-4">
        Product Variants
      </h3>

      <div className="grid grid-cols-5 gap-3">

        <input placeholder="Size"
        value={form.size}
        onChange={(e)=>setForm({...form,size:e.target.value})}
        className="border p-2"/>

        <input placeholder="Color"
        value={form.color}
        onChange={(e)=>setForm({...form,color:e.target.value})}
        className="border p-2"/>

        <input placeholder="Fabric"
        value={form.fabric}
        onChange={(e)=>setForm({...form,fabric:e.target.value})}
        className="border p-2"/>

        <input placeholder="Price"
        value={form.price}
        onChange={(e)=>setForm({...form,price:e.target.value})}
        className="border p-2"/>

        <input placeholder="Stock"
        value={form.stock}
        onChange={(e)=>setForm({...form,stock:e.target.value})}
        className="border p-2"/>

      </div>

      <button
        onClick={addVariant}
        className="mt-4 bg-black text-white px-4 py-2 rounded"
      >
        Add Variant
      </button>

      <div className="mt-4">

        {variants.map(v=>(
          <div key={v.id} className="text-sm border p-2 mt-2 rounded">
            {v.size} / {v.color} / {v.fabric} — ₹{v.price}
          </div>
        ))}

      </div>

    </div>
  )
}