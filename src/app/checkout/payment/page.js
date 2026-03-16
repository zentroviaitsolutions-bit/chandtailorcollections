"use client"
import { useRouter } from "next/navigation"

export default function PaymentPage() {
  const router = useRouter()

  const fakePayment = () => {
    setTimeout(()=>{
      router.push("/checkout/success")
    },1500)
  }

  return (
    <div className="text-center py-32">
      <h1 className="text-4xl font-bold mb-6">Payment</h1>
      <p className="mb-10">Razorpay will be integrated here</p>

      <button onClick={fakePayment} className="btn-primary">
        Pay Now
      </button>
    </div>
  )
}
