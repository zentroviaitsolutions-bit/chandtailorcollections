"use client"

import { Star } from "lucide-react"
import { motion } from "framer-motion"

export default function Testimonials() {
  const testimonials = [
    {
      name: "Rajesh Kumar",
      role: "Wedding Client",
      text: "The sherwani was absolutely perfect! The fit was impeccable and the craftsmanship is out of this world. Highly recommended!",
      rating: 5,
      image: "/image1.webp"
    },
    {
      name: "Priya Sharma",
      role: "Business Executive",
      text: "I've been ordering custom suits from Chand Tailor for 3 years now. The quality and attention to detail is unmatched.",
      rating: 5,
      image: "/image2.webp"
    },
    {
      name: "Amit Patel",
      role: "Event Organizer",
      text: "We ordered sherwanis for 15 people for an event. The turnaround time was quick and everyone looked amazing!",
      rating: 5,
      image: "/image3.jpg"
    },
    {
      name: "Neha Desai",
      role: "Fashion Designer",
      text: "As someone in the fashion industry, I appreciate true craftsmanship. Chand Tailor delivers excellence every time.",
      rating: 5,
      image: "/image1.webp"
    }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  }

  return (
    <section className="py-20 px-6 bg-[var(--bg-main)]/50">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4">
            What Our Clients Say
          </h2>
          <p className="font-lora text-lg text-[var(--text-secondary)]">
            Join thousands of satisfied customers who trust us for their special moments
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {testimonials.map((testimonial, idx) => (
            <motion.div
              key={idx}
              className="bg-[var(--bg-header)] border border-[var(--border-soft)] rounded-xl p-8 hover:border-[var(--accent)] transition"
              variants={itemVariants}
              whileHover={{
                y: -8,
                boxShadow: "0 20px 40px rgba(56, 189, 248, 0.1)",
              }}
            >
              {/* Rating */}
              <motion.div
                className="flex gap-1 mb-4"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: idx * 0.1 + 0.3 }}
                viewport={{ once: true }}
              >
                {[...Array(testimonial.rating)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ rotate: [0, 360] }}
                    transition={{
                      duration: 0.6,
                      delay: i * 0.1,
                      ease: "easeOut",
                    }}
                  >
                    <Star size={18} className="fill-[var(--accent)] text-[var(--accent)]" />
                  </motion.div>
                ))}
              </motion.div>

              {/* Review Text */}
              <p className="font-lora text-[var(--text-secondary)] mb-6 italic">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                viewport={{ once: true }}
              >
                <p className="font-playfair font-bold text-[var(--text-primary)]">
                  {testimonial.name}
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  {testimonial.role}
                </p>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
