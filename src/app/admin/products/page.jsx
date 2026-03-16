"use client"

import { useState, useEffect } from "react"
import supabase from "@/lib/supabaseClient"

export default function AdminProducts() {

  const [products,setProducts] = useState([])
  const [search,setSearch] = useState("")
  const [categoryFilter,setCategoryFilter] = useState("all")
  const [loading,setLoading] = useState(false)
  const [preview,setPreview] = useState(null)

  const [form,setForm] = useState({
    id:null,
    name:"",
    description:"",
    category:"",
    price:"",
    stock:"",
    status:"active",
    image:null
  })

  useEffect(()=>{loadProducts()},[])

  async function loadProducts(){

    const {data} = await supabase
      .from("products")
      .select("*")
      .order("created_at",{ascending:false})

    setProducts(data || [])
  }

  async function uploadImage(file){

    const ext = file.name.split(".").pop()
    const name = `${Date.now()}-${Math.random()}.${ext}`

    const {error} = await supabase.storage
      .from("product-images")
      .upload(name,file)

    if(error) throw error

    const {data} = supabase.storage
      .from("product-images")
      .getPublicUrl(name)

    return data.publicUrl
  }

  async function handleSubmit(e){

    e.preventDefault()
    setLoading(true)

    try{

      let imageUrl = null

      if(form.image){
        imageUrl = await uploadImage(form.image)
      }

      if(form.id){

        await supabase
          .from("products")
          .update({
            name:form.name,
            description:form.description,
            category:form.category,
            price:Number(form.price),
            stock:Number(form.stock),
            status:form.status,
            image_url:imageUrl || undefined
          })
          .eq("id",form.id)

      }else{

        await supabase
          .from("products")
          .insert({
            name:form.name,
            description:form.description,
            category:form.category,
            price:Number(form.price),
            stock:Number(form.stock),
            status:form.status,
            image_url:imageUrl
          })

      }

      resetForm()
      loadProducts()

    }catch(err){
      alert(err.message)
    }

    setLoading(false)
  }

  function resetForm(){

    setForm({
      id:null,
      name:"",
      description:"",
      category:"",
      price:"",
      stock:"",
      status:"active",
      image:null
    })

    setPreview(null)
  }

  function editProduct(p){

    setForm({
      id:p.id,
      name:p.name,
      description:p.description,
      category:p.category,
      price:p.price,
      stock:p.stock,
      status:p.status,
      image:null
    })

    setPreview(p.image_url)
  }

  async function deleteProduct(id){

    if(!confirm("Delete this product?")) return

    await supabase
      .from("products")
      .delete()
      .eq("id",id)

    loadProducts()
  }

  async function toggleStatus(product){

    const newStatus = product.status === "active" ? "draft" : "active"

    await supabase
      .from("products")
      .update({status:newStatus})
      .eq("id",product.id)

    loadProducts()
  }

  const filteredProducts = products
    .filter(p=>p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p=>categoryFilter==="all" || p.category===categoryFilter)

  const categories = [...new Set(products.map(p=>p.category).filter(Boolean))]

  return(

    <div className="max-w-[1400px] mx-auto p-10">

      <h1 className="text-4xl font-bold mb-10">
        Products Dashboard
      </h1>

      {/* SEARCH + FILTER */}
      <div className="flex gap-4 mb-10">

        <input
          placeholder="Search products..."
          value={search}
          onChange={(e)=>setSearch(e.target.value)}
          className="border p-3 rounded-lg w-full"
        />

        <select
          value={categoryFilter}
          onChange={(e)=>setCategoryFilter(e.target.value)}
          className="border p-3 rounded-lg"
        >
          <option value="all">All</option>

          {categories.map(c=>(
            <option key={c}>{c}</option>
          ))}

        </select>

      </div>

      {/* PRODUCT FORM */}

      <form
        onSubmit={handleSubmit}
        className="grid md:grid-cols-2 gap-6 border p-8 rounded-xl mb-14"
      >

        <input
          placeholder="Product Name"
          required
          value={form.name}
          onChange={(e)=>setForm({...form,name:e.target.value})}
          className="border p-3 rounded-lg"
        />

        <input
          placeholder="Category"
          value={form.category}
          onChange={(e)=>setForm({...form,category:e.target.value})}
          className="border p-3 rounded-lg"
        />

        <input
          type="number"
          placeholder="Price"
          required
          value={form.price}
          onChange={(e)=>setForm({...form,price:e.target.value})}
          className="border p-3 rounded-lg"
        />

        <input
          type="number"
          placeholder="Stock"
          required
          value={form.stock}
          onChange={(e)=>setForm({...form,stock:e.target.value})}
          className="border p-3 rounded-lg"
        />

        <textarea
          placeholder="Description"
          required
          value={form.description}
          onChange={(e)=>setForm({...form,description:e.target.value})}
          className="border p-3 rounded-lg md:col-span-2"
        />

        <input
          type="file"
          onChange={(e)=>{
            const file = e.target.files[0]
            setForm({...form,image:file})
            setPreview(URL.createObjectURL(file))
          }}
          className="border p-3 rounded-lg md:col-span-2"
        />

        {preview && (
          <img src={preview} className="w-40 rounded-lg md:col-span-2"/>
        )}

        <button className="bg-black text-white p-3 rounded-lg md:col-span-2">
          {loading ? "Saving..." : form.id ? "Update Product" : "Create Product"}
        </button>

      </form>

      {/* PRODUCTS GRID */}

      <div className="grid md:grid-cols-3 gap-6">

        {filteredProducts.map(p=>(

          <div
            key={p.id}
            className="border rounded-xl overflow-hidden hover:shadow-lg transition"
          >

            {p.image_url && (
              <img
                src={p.image_url}
                className="h-48 w-full object-cover"
              />
            )}

            <div className="p-5">

              <h3 className="font-semibold text-lg">
                {p.name}
              </h3>

              <p className="text-sm opacity-70">
                {p.category}
              </p>

              <p className="font-bold mt-1">
                ₹{p.price}
              </p>

              <p className="text-sm">
                Stock: {p.stock}
              </p>

              <div className="flex items-center gap-3 mt-2">

                <span
                  className={`text-xs px-2 py-1 rounded ${
                    p.status==="active"
                      ? "bg-green-200"
                      : "bg-yellow-200"
                  }`}
                >
                  {p.status}
                </span>

                <button
                  onClick={()=>toggleStatus(p)}
                  className="text-xs underline"
                >
                  Toggle
                </button>

              </div>

              <div className="flex gap-3 mt-4">

                <button
                  onClick={()=>editProduct(p)}
                  className="text-blue-600 text-sm"
                >
                  Edit
                </button>

                <button
                  onClick={()=>deleteProduct(p.id)}
                  className="text-red-600 text-sm"
                >
                  Delete
                </button>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  )
}