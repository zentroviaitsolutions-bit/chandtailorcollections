"use client"

export default function CheckoutPage() {
  return (
    <div className="px-6 md:px-16 py-20 text-center">
      <h1 className="text-4xl font-bold mb-6">
        Payment Gateway
      </h1>

      <p className="text-[var(--text-secondary)] mb-10">
        This is where Razorpay / Stripe integration will go.
      </p>

      <button className="btn-primary w-full sm:w-auto">
        Pay Now
      </button>
    </div>
  )
}
