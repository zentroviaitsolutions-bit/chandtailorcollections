"use client"

import { useState } from "react"
import { useShop } from "@/context/ShopContext"
import { useAuth } from "@/context/AuthContext"
import Image from "next/image"
import { products } from "@/data/products"

export default function CustomizePage() {
  const { addToCart } = useShop()
  const { user } = useAuth()

  const [selectedProduct, setSelectedProduct] = useState(products[0] || null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(selectedProduct?.colors?.[0]?.name || null)
  const [fabric, setFabric] = useState("")
  const [embellishments, setEmbellishments] = useState("")
  const [measurements, setMeasurements] = useState({
    chest: "",
    length: "",
    sleeve: "",
    waist: ""
  })

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Please select a size")
      return
    }

    const customProduct = {
      ...selectedProduct,
      selectedSize,
      selectedColor,
      customOptions: { fabric, embellishments },
      measurements,
      image: selectedProduct?.gallery?.[0] || ""
    }

    addToCart(customProduct)
    alert("Added to cart!")
  }

  return (
    <div className="px-6 md:px-16 py-20">
      <h1 className="text-4xl font-bold mb-6 text-[var(--text-primary)]">
        Customize Your Outfit
      </h1>
      <p className="text-[var(--text-secondary)] mb-12">
        Use our AI assistant on the chat to get personalized recommendations, or customize manually below.
      </p>

      <div className="grid md:grid-cols-2 gap-12">
        {/* LEFT: Product Selection & Preview */}
        <div>
          <div className="mb-8">
            <h2 className="font-semibold mb-4 text-[var(--text-primary)]">
              Select Product
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {products.slice(0, 4).map((prod) => (
                <button
                  key={prod.id}
                  onClick={() => setSelectedProduct(prod)}
                  className={`p-4 rounded-lg border-2 transition ${
                    selectedProduct?.id === prod.id
                      ? "border-[var(--accent)] bg-[var(--bg-header)]"
                      : "border-[var(--border-soft)]"
                  }`}
                >
                  {prod.name}
                </button>
              ))}
            </div>
          </div>

          {selectedProduct && (
            <div className="relative w-full h-96 rounded-xl overflow-hidden mb-6">
              <Image
                src={selectedProduct.gallery?.[0] || "/image1.webp"}
                alt={selectedProduct.name}
                fill
                className="object-cover"
              />
            </div>
          )}

          {selectedProduct && (
            <>
              <h3 className="text-2xl font-semibold mb-2 text-[var(--text-primary)]">
                {selectedProduct.name}
              </h3>
              <p className="text-[var(--accent)] font-bold text-xl mb-4">
                ₹ {selectedProduct.price}
              </p>
              <p className="text-[var(--text-secondary)] text-sm mb-6">
                {selectedProduct.description}
              </p>
            </>
          )}
        </div>

        {/* RIGHT: Customization Options */}
        <div className="space-y-8">
          {/* Color */}
          {selectedProduct && (
            <div>
              <h3 className="font-semibold mb-3 text-[var(--text-primary)]">
                Color
              </h3>
              <div className="flex gap-3">
                {selectedProduct.colors?.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`px-4 py-2 rounded-lg border-2 transition ${
                      selectedColor === color.name
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border-soft)]"
                    }`}
                  >
                    {color.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size */}
          {selectedProduct && (
            <div>
              <h3 className="font-semibold mb-3 text-[var(--text-primary)]">
                Size
              </h3>
              <div className="flex gap-2 flex-wrap">
                {selectedProduct.sizes?.map((sizeObj) => (
                  <button
                    key={sizeObj.size}
                    disabled={sizeObj.stock === 0}
                    onClick={() => setSelectedSize(sizeObj.size)}
                    className={`w-12 h-12 rounded-lg border-2 transition font-semibold ${
                      selectedSize === sizeObj.size
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border-soft)]"
                    } ${sizeObj.stock === 0 ? "opacity-40 cursor-not-allowed" : ""}`}
                  >
                    {sizeObj.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Fabric */}
          <div>
            <h3 className="font-semibold mb-3 text-[var(--text-primary)]">
              Fabric Preference
            </h3>
            <select
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              className="input w-full"
            >
              <option value="">Select fabric...</option>
              <option value="cotton">Cotton</option>
              <option value="silk">Silk</option>
              <option value="linen">Linen</option>
              <option value="wool">Wool Blend</option>
              <option value="poly">Poly Blend</option>
            </select>
          </div>

          {/* Embellishments */}
          <div>
            <h3 className="font-semibold mb-3 text-[var(--text-primary)]">
              Embellishments
            </h3>
            <textarea
              value={embellishments}
              onChange={(e) => setEmbellishments(e.target.value)}
              placeholder="Describe any embroidery, beads, or details you'd like..."
              className="input w-full h-24"
            />
          </div>

          {/* Measurements */}
          <div>
            <h3 className="font-semibold mb-3 text-[var(--text-primary)]">
              Measurements (in inches)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: "chest", label: "Chest" },
                { key: "length", label: "Length" },
                { key: "sleeve", label: "Sleeve" },
                { key: "waist", label: "Waist" }
              ].map((field) => (
                <input
                  key={field.key}
                  type="number"
                  placeholder={field.label}
                  value={measurements[field.key]}
                  onChange={(e) =>
                    setMeasurements({ ...measurements, [field.key]: e.target.value })
                  }
                  className="input"
                />
              ))}
            </div>
          </div>

          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            className="btn-primary w-full py-3"
          >
            Add Custom Order to Cart
          </button>

          {/* Info */}
          <div className="p-4 bg-[var(--bg-header)] border border-[var(--border-soft)] rounded-lg">
            <p className="text-sm text-[var(--text-secondary)]">
              💡 <strong>Tip:</strong> Use the AI assistant (chat button) to get personalized recommendations based on your preferences!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
