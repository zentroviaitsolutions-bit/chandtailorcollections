import Image from "next/image"
import Link from "next/link"

export default function ProudctGrid({ products = [] }) {
  if (!products.length) {
    return (
      <div className="text-center text-gray-500">
        No products available
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {products.map((product) => (
        <Link key={product.id} href={`/product/${product.id}`}>
          <div className="group relative rounded-2xl overflow-hidden bg-[var(--bg-header)] border border-[var(--border-soft)] shadow-md hover:shadow-lg transition">
            
            <div className="relative h-[300px] overflow-hidden">
              <Image
                src={product.image_url || "/image1.webp"}
                alt={product.name}
                fill
                className="object-cover group-hover:scale-105 transition duration-500"
              />
            </div>

            <div className="p-6 text-center">
              <h3 className="font-playfair text-lg font-bold text-[var(--text-primary)]">
                {product.name}
              </h3>

              <p className="mt-3 text-[var(--accent)] font-bold text-xl">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>
            </div>

          </div>
        </Link>
      ))}
    </div>
  )
}