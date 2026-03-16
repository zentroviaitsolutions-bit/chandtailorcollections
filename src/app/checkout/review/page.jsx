"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function ReviewPage() {
  const router = useRouter()
  const [address, setAddress] = useState(null)
  const [loading, setLoading] = useState(true)

  // -------- LOAD ADDRESS SAFELY --------
  const loadAddress = () => {
    try {
      const saved = localStorage.getItem("address")

      if (!saved) {
        router.replace("/checkout/address")
        return
      }

      const parsed = JSON.parse(saved)

      // prevent crash if old schema
      setAddress({
        name: parsed?.name ?? "",
        phone: parsed?.phone ?? "",
        address: parsed?.address ?? "",
        city: parsed?.city ?? "",
        state: parsed?.state ?? "",
        pincode: parsed?.pincode ?? ""
      })

      setLoading(false)
    } catch {
      router.replace("/checkout/address")
    }
  }

  useEffect(() => {
    loadAddress()

    // refresh when user comes back
    window.addEventListener("focus", loadAddress)
    return () => window.removeEventListener("focus", loadAddress)
  }, [])

  // -------- LOADING UI --------
  if (loading) {
    return (
      <div className="max-w-xl mx-auto py-16 px-6 animate-pulse space-y-4">
        <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-40"/>
        <div className="h-40 bg-gray-300 dark:bg-gray-700 rounded-xl"/>
        <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded-xl"/>
      </div>
    )
  }

  // -------- ADDRESS FORMAT --------
  const fullAddress = `${address.address}, ${address.city}, ${address.state} - ${address.pincode}`

  const isValid =
    address.name &&
    address.phone &&
    address.address &&
    address.city &&
    address.state &&
    address.pincode

  // -------- UI --------
  return (
    <div className="max-w-xl mx-auto py-16 px-6 space-y-6">

      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
        Review Order
      </h1>

      {/* ADDRESS CARD */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-5 space-y-3 bg-white dark:bg-gray-900 shadow-sm">

        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Delivering to
            </p>
            <h2 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
              {address.name}
            </h2>
          </div>

          <button
            onClick={() => router.push("/checkout/address")}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Change
          </button>
        </div>

        <p className="text-gray-700 dark:text-gray-300">
          {address.phone}
        </p>

        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          {fullAddress}
        </p>

        <div className="text-sm font-medium text-green-600 dark:text-green-400">
          Delivery available at {address.pincode}
        </div>
      </div>

      {/* PAYMENT BUTTON */}
      <button
        disabled={!isValid}
        className={`w-full py-4 rounded-xl font-semibold transition
        ${isValid
          ? "btn-primary"
          : "bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed"
        }`}
      >
        {isValid ? "Proceed to Payment" : "Complete Address First"}
      </button>

    </div>
  )
}

