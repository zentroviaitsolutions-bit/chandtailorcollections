import Image from "next/image"

async function getProduct(id) {
  const res = await fetch(`http://localhost:3000/api/products?id=${id}`, {
    cache: "no-store",
  })

  const result = await res.json()

  return result.data?.[0] || null
}

export default async function ProductPage({ params }) {
  const id = params.id

  const product = await getProduct(id)

  if (!product) {
    return (
      <div className="p-10 text-center text-lg">
        Product not found
      </div>
    )
  }

  return (
    <div className="p-10 grid md:grid-cols-2 gap-10">
      <div className="relative h-[500px]">
        <Image
          src={product.image_url || "/image1.webp"}
          alt={product.name}
          fill
          className="object-cover rounded"
        />
      </div>

      <div>
        <h1 className="text-4xl font-bold">{product.name}</h1>

        <p className="text-2xl font-bold mt-4">
          ₹{product.price}
        </p>

        <p className="mt-6 text-gray-600">
          {product.description}
        </p>
      </div>
    </div>
  )
}