"use client"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

export default function AddressPage() {
  const router = useRouter()

  const defaultForm = {
    name: "",
    phone: "",
    city: "",
    state: "",
    pincode: "",
    address: ""
  }

  const [form, setForm] = useState(defaultForm)
  const [checkingPin, setCheckingPin] = useState(false)
  const [pinError, setPinError] = useState("")
  const [locationLoading, setLocationLoading] = useState(false)

  // LOAD SAVED ADDRESS
  useEffect(() => {
    const saved = localStorage.getItem("address")

    if (saved) {
      try {
        const parsed = JSON.parse(saved)

        setForm({
          name: parsed?.name ?? "",
          phone: parsed?.phone ?? "",
          city: parsed?.city ?? "",
          state: parsed?.state ?? "",
          pincode: parsed?.pincode ?? "",
          address: parsed?.address ?? ""
        })
      } catch {
        setForm(defaultForm)
      }
    }
  }, [])

  // PINCODE AUTO FILL
  const handlePincode = async (pin) => {
    if (!/^\d*$/.test(pin)) return

    setForm(prev => ({ ...prev, pincode: pin }))
    setPinError("")

    if (pin.length !== 6) {
      setForm(prev => ({ ...prev, city: "", state: "" }))
      return
    }

    setCheckingPin(true)

    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
      const data = await res.json()

      if (data[0]?.Status === "Success") {
        const post = data[0].PostOffice[0]

        setForm(prev => ({
          ...prev,
          city: post?.District ?? "",
          state: post?.State ?? ""
        }))
      } else {
        setPinError("Sorry! We do not deliver to this pincode")
        setForm(prev => ({ ...prev, city: "", state: "" }))
      }

    } catch {
      setPinError("Unable to verify pincode")
    }

    setCheckingPin(false)
  }

  // LOCATION
  const useMyLocation = () => {
    setLocationLoading(true)
    setPinError("")

    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords

        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        )

        const data = await res.json()
        const addr = data.address
        const detectedPin = addr?.postcode ?? ""

        setForm(prev => ({
          ...prev,
          address: addr?.road ?? "",
          city: addr?.city ?? addr?.town ?? addr?.village ?? "",
          state: addr?.state ?? "",
          pincode: detectedPin
        }))

        if (detectedPin) handlePincode(detectedPin)

      } catch {
        setPinError("Unable to detect location")
      }

      setLocationLoading(false)
    },
    () => {
      setPinError("Permission denied for location")
      setLocationLoading(false)
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem("address", JSON.stringify(form))
    router.push("/checkout/review")
  }

  // UI
  return (
    <div className="max-w-xl mx-auto py-16 px-6">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-gray-100">
        Delivery Address
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* NAME */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Full Name
          </label>
          <input
            required
            value={form.name}
            onChange={e=>setForm({...form,name:e.target.value})}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700
            bg-white dark:bg-gray-900
            text-gray-900 dark:text-gray-100
            px-4 py-3 outline-none
            focus:ring-2 focus:ring-black dark:focus:ring-white"
          />
        </div>

        {/* PHONE */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Phone Number
          </label>
          <input
            required
            maxLength={10}
            value={form.phone}
            onChange={e=>{
              const val = e.target.value.replace(/\D/g,"")
              setForm({...form,phone:val})
            }}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700
            bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
            px-4 py-3 outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
          />
        </div>

        {/* PINCODE */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Pincode
          </label>

          <div className="flex gap-2">
            <input
              required
              maxLength={6}
              value={form.pincode}
              onChange={e=>handlePincode(e.target.value)}
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
              px-4 py-3 outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
            />

            <button
              type="button"
              onClick={useMyLocation}
              className="px-4 rounded-lg border border-gray-300 dark:border-gray-700
              hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {locationLoading ? "Detecting..." : "Use Location"}
            </button>
          </div>

          {checkingPin && (
            <p className="text-sm text-gray-500 mt-1">
              Checking delivery availability...
            </p>
          )}

          {!checkingPin && form.city && !pinError && (
            <p className="text-sm text-green-600 mt-1">
              ✔ Delivery available in this area
            </p>
          )}

          {pinError && (
            <p className="text-sm text-red-500 mt-1">{pinError}</p>
          )}
        </div>

        {/* CITY */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            City
          </label>
          <input value={form.city} readOnly
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700
            bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-4 py-3"
          />
        </div>

        {/* STATE */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            State
          </label>
          <input value={form.state} readOnly
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700
            bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-4 py-3"
          />
        </div>

        {/* ADDRESS */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Full Address
          </label>
          <textarea
            required
            value={form.address}
            onChange={e=>setForm({...form,address:e.target.value})}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700
            bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
            px-4 py-3 min-h-[110px] outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
          />
        </div>

        <button className="btn-primary w-full mt-4">
          Continue to Review
        </button>
      </form>
    </div>
  )
}
