"use client"

import { Award, Users, Heart, Zap, Lock, Globe } from "lucide-react"
import { motion } from "framer-motion"

export default function WhyChooseUs() {
  const reasons = [
    {
      icon: Award,
      title: "Master Craftsmanship",
      description: "Over 30 years of expertise in creating premium custom garments with unmatched quality"
    },
    {
      icon: Users,
      title: "1000+ Happy Clients",
      description: "Trusted by thousands across India for weddings, corporate events, and special occasions"
    },
    {
      icon: Heart,
      title: "100% Customizable",
      description: "Every stitch is tailored to your preferences - fabric, design, fit, and style"
    },
    {
      icon: Zap,
      title: "AI-Powered Assistant",
      description: "VaelThor helps you design your perfect outfit with instant recommendations"
    },
    {
      icon: Lock,
      title: "Quality Guaranteed",
      description: "Premium fabrics and meticulous attention to detail in every creation"
    },
    {
      icon: Globe,
      title: "Pan-India Delivery",
      description: "Fast and reliable shipping across the country with real-time tracking"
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

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 30 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  }

  return (
    <section className="py-20 px-6 bg-gradient-to-r from-[var(--accent)]/5 to-[var(--accent)]/10">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4">
            Why Choose Chand Tailor
          </h2>
          <p className="font-lora text-lg text-[var(--text-secondary)]">
            The difference is in the details
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {reasons.map((reason, idx) => {
            const Icon = reason.icon
            return (
              <motion.div
                key={idx}
                className="group bg-[var(--bg-header)] border border-[var(--border-soft)] rounded-xl p-8 hover:border-[var(--accent)] transition"
                variants={cardVariants}
                whileHover={{
                  y: -8,
                  boxShadow: "0 20px 40px rgba(56, 189, 248, 0.1)",
                  borderColor: "var(--accent)",
                }}
              >
                {/* Icon */}
                <motion.div
                  className="mb-4 inline-block p-3 rounded-full bg-[var(--accent)]/10 group-hover:bg-[var(--accent)]/20 transition"
                  whileHover={{
                    scale: 1.2,
                    rotate: 360,
                    backgroundColor: "rgba(56, 189, 248, 0.2)",
                  }}
                  transition={{ duration: 0.6 }}
                >
                  <Icon size={32} className="text-[var(--accent)]" />
                </motion.div>

                {/* Title */}
                <motion.h3
                  className="font-playfair text-xl font-bold text-[var(--text-primary)] mb-3"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: idx * 0.1 + 0.2 }}
                  viewport={{ once: true }}
                >
                  {reason.title}
                </motion.h3>

                {/* Description */}
                <motion.p
                  className="font-lora text-[var(--text-secondary)]"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: idx * 0.1 + 0.3 }}
                  viewport={{ once: true }}
                >
                  {reason.description}
                </motion.p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
