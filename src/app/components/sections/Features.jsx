"use client"

import { Award, Scissors, Clock, Zap } from "lucide-react"
import { motion } from "framer-motion"

export default function Features() {
  const features = [
    {
      icon: Award,
      title: "Premium Quality",
      description: "Finest fabrics and materials"
    },
    {
      icon: Scissors,
      title: "Custom Tailoring",
      description: "Perfect fit guaranteed"
    },
    {
      icon: Clock,
      title: "30+ Years Experience",
      description: "Trusted by thousands"
    },
    {
      icon: Zap,
      title: "Quick Delivery",
      description: "7-14 days turnaround"
    }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  }

  return (
    <section className="py-20 px-6 bg-[var(--bg-main)]/50">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {features.map((feature, idx) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={idx}
                className="flex flex-col items-center text-center p-6 rounded-xl bg-[var(--bg-header)] border border-[var(--border-soft)] hover:border-[var(--accent)] transition hover:shadow-lg"
                variants={itemVariants}
                whileHover={{
                  y: -5,
                  boxShadow: "0 20px 40px rgba(56, 189, 248, 0.15)",
                }}
              >
                <motion.div
                  className="mb-4 p-3 rounded-full bg-[var(--accent)]/10"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 200 }}
                >
                  <Icon size={32} className="text-[var(--accent)]" />
                </motion.div>
                <h3 className="font-playfair text-xl font-bold text-[var(--text-primary)] mb-2">
                  {feature.title}
                </h3>
                <p className="font-lora text-[var(--text-secondary)]">
                  {feature.description}
                </p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
