import Hero from "@/app/components/sections/Hero"
import Features from "@/app/components/sections/Features"
import ProudctGrid from "@/app/components/sections/ProudctGrid"
import HowItWorks from "@/app/components/sections/HowItWorks"
import WhyChooseUs from "@/app/components/sections/WhyChooseUs"
import Testimonials from "@/app/components/sections/Testimonials"
import AppointmentCTA from "@/app/components/sections/AppointmentCTA"
import CTA from "@/app/components/sections/CTA"

async function getProducts() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/products?status=eq.active&order=created_at.desc&limit=4`,
      {
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        },
        next: { revalidate: 60 }, // Cache for 60 seconds
      }
    )

    if (!res.ok) {
      console.error("Failed to fetch products:", res.statusText)
      return []
    }

    return await res.json()
  } catch (error) {
    console.error("Fetch error:", error.message)
    return []
  }
}

export default async function Home() {
  const products = await getProducts()

  return (
    <>
      <Hero />
      <Features />

      {/* Featured Collection */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4">
              Featured Collection
            </h2>
            <p className="font-lora text-lg text-[var(--text-secondary)]">
              Explore our handpicked selection of premium designs
            </p>
          </div>

          <ProudctGrid products={products} />
        </div>
      </section>

      <HowItWorks />
      <WhyChooseUs />
      <Testimonials />
      <AppointmentCTA />
      <CTA />

      <section className="py-12 text-center">
        <p className="font-lora text-[var(--text-secondary)] text-lg">
          Experience timeless tailoring crafted for elegance and distinction.
        </p>
      </section>
    </>
  )
}

// export default function Home() {
//   return (
//     <section className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6">
//       <h1 className="text-4xl md:text-6xl font-bold mb-6">
//         Chand Tailor Collection
//       </h1>

//       <p className="max-w-2xl text-[var(--text-secondary)] mb-8">
//         Premium craftsmanship meets modern elegance.
//       </p>

//       <button className="btn-primary">
//         Explore Collection
//       </button>
//     </section>
//   )
// }

