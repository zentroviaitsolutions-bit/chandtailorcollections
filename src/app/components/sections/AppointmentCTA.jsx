"use client"

import Link from "next/link"
import { Calendar, MapPin, Phone } from "lucide-react"
import { motion } from "framer-motion"

export default function AppointmentCTA() {
  const iconVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { type: "spring", stiffness: 100, damping: 10 },
    },
    hover: { scale: 1.2, rotate: 5 },
  }

  const contentVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5 },
    }),
  }

  const boxVariants = {
    hidden: { opacity: 0, x: 50, scale: 0.95 },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  }

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Left Side - Content */}
          <motion.div variants={contentVariants}>
            <motion.h2
              className="font-playfair text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6"
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              Book Your Personal Consultation
            </motion.h2>

            <motion.p
              className="font-lora text-lg text-[var(--text-secondary)] mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              Meet with our expert tailors for a personalized consultation. Get expert advice on fabrics, designs, and custom measurements for your perfect outfit.
            </motion.p>

            <motion.div className="space-y-4 mb-8">
              {[
                {
                  icon: Calendar,
                  title: "Flexible Scheduling",
                  desc: "Book appointments at your convenience"
                },
                {
                  icon: MapPin,
                  title: "Multiple Locations",
                  desc: "Visit our studios across major cities"
                },
                {
                  icon: Phone,
                  title: "Expert Guidance",
                  desc: "Professional stylists & tailors at your service"
                }
              ].map((item, i) => (
                <motion.div
                  key={i}
                  className="flex items-start gap-4"
                  custom={i}
                  variants={itemVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  whileHover={{ x: 10 }}
                >
                  <motion.div variants={iconVariants} whileHover="hover">
                    <item.icon size={24} className="text-[var(--accent)] flex-shrink-0 mt-1" />
                  </motion.div>
                  <div>
                    <p className="font-playfair font-bold text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link href="/appointments">
                  <button className="btn-primary px-8 py-4 text-lg">
                    Book Appointment Now
                  </button>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right Side - Info Box */}
          <motion.div
            className="bg-gradient-to-br from-[var(--accent)]/10 to-[var(--accent)]/5 border border-[var(--accent)]/20 rounded-2xl p-8"
            variants={boxVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            whileHover={{ boxShadow: "0 20px 40px rgba(56, 189, 248, 0.1)" }}
          >
            <motion.div className="space-y-6">
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                viewport={{ once: true }}
              >
                <p className="text-sm text-[var(--text-secondary)] font-semibold mb-2">
                  APPOINTMENT DURATION
                </p>
                <motion.p
                  className="font-playfair text-2xl font-bold text-[var(--text-primary)]"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  30-45 Minutes
                </motion.p>
              </motion.div>

              <div className="border-t border-[var(--border-soft)]">
                <p className="text-sm text-[var(--text-secondary)] font-semibold mb-2 mt-6">
                  WHAT TO EXPECT
                </p>
                <motion.ul
                  className="space-y-2 text-[var(--text-secondary)] font-lora"
                  initial="hidden"
                  whileInView="visible"
                  transition={{ staggerChildren: 0.05, delayChildren: 0.3 }}
                  viewport={{ once: true }}
                >
                  {[
                    "Fabric selection & recommendations",
                    "Design customization guidance",
                    "Professional measurements",
                    "Timeline & pricing discussion",
                    "Expert styling tips"
                  ].map((item, i) => (
                    <motion.li
                      key={i}
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4 }}
                      viewport={{ once: true }}
                    >
                      <motion.span
                        className="text-[var(--accent)]"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                      >
                        ✓
                      </motion.span>
                      {item}
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
