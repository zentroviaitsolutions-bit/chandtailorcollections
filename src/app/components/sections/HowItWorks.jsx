"use client"

import { Palette, Ruler, Scissors, Truck } from "lucide-react"
import { motion } from "framer-motion"

export default function HowItWorks() {
  const steps = [
    {
      icon: Palette,
      number: "1",
      title: "Choose Your Design",
      description: "Browse our collection or create a custom design with our AI assistant"
    },
    {
      icon: Ruler,
      number: "2",
      title: "Perfect Measurements",
      description: "Provide precise measurements for the perfect fit guaranteed"
    },
    {
      icon: Scissors,
      number: "3",
      title: "Expert Crafting",
      description: "Our master tailors meticulously craft your outfit with finest fabrics"
    },
    {
      icon: Truck,
      number: "4",
      title: "Fast Delivery",
      description: "Receive your masterpiece within 7-14 days at your doorstep"
    }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const stepVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  }

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4">
            How It Works
          </h2>
          <p className="font-lora text-lg text-[var(--text-secondary)]">
            Four simple steps to your perfect custom outfit
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {steps.map((step, idx) => {
            const Icon = step.icon
            return (
              <motion.div
                key={idx}
                className="relative"
                variants={stepVariants}
                whileHover={{ y: -8 }}
              >
                {/* Step Circle */}
                <motion.div
                  className="flex items-center justify-center mb-6"
                  whileHover={{ scale: 1.1 }}
                >
                  <motion.div
                    className="relative"
                    animate={{ y: [0, -10, 0] }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      delay: idx * 0.2,
                    }}
                  >
                    <motion.div
                      className="w-20 h-20 rounded-full bg-[var(--accent)]/10 border-2 border-[var(--accent)] flex items-center justify-center"
                      whileHover={{
                        boxShadow: "0 0 30px rgba(56, 189, 248, 0.4)",
                        scale: 1.05,
                      }}
                    >
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 4, repeat: Infinity }}
                      >
                        <Icon size={40} className="text-[var(--accent)]" />
                      </motion.div>
                    </motion.div>

                    {/* Number Badge */}
                    <motion.div
                      className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center font-bold text-sm"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 100,
                        damping: 8,
                        delay: idx * 0.1,
                      }}
                      viewport={{ once: true }}
                    >
                      {step.number}
                    </motion.div>
                  </motion.div>
                </motion.div>

                {/* Connector Line (hide on last item and mobile) */}
                {idx < steps.length - 1 && (
                  <motion.div
                    className="hidden lg:block absolute top-10 -right-8 w-16 h-0.5 bg-gradient-to-r from-[var(--accent)] to-transparent"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    transition={{ duration: 0.6, delay: (idx + 1) * 0.15 }}
                    viewport={{ once: true }}
                    style={{ originX: 0 }}
                  />
                )}

                {/* Content */}
                <motion.div
                  className="text-center"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 + 0.3 }}
                  viewport={{ once: true }}
                >
                  <h3 className="font-playfair text-xl font-bold text-[var(--text-primary)] mb-2">
                    {step.title}
                  </h3>
                  <p className="font-lora text-[var(--text-secondary)]">
                    {step.description}
                  </p>
                </motion.div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
