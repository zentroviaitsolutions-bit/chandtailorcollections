"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { motion } from "framer-motion"

export default function CTA() {
  return (
    <section className="py-24 px-6 bg-gradient-to-r from-[var(--accent)]/10 to-[var(--accent)]/5">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, margin: "-100px" }}
          className="space-y-8"
        >
          {/* Main Heading */}
          <motion.h2
            className="font-playfair text-5xl md:text-6xl font-bold text-[var(--text-primary)]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
          >
            Ready to Create Your Perfect Outfit?
          </motion.h2>

          {/* Description */}
          <motion.p
            className="font-lora text-xl text-[var(--text-secondary)] max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            Let our expert craftsmen transform your vision into reality. With over 30 years of experience, we guarantee premium quality and perfect fit for every occasion.
          </motion.p>

          {/* Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-6 justify-center pt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link
                href="/checkout"
                className="inline-flex items-center gap-2 bg-[var(--accent)] text-white px-8 py-4 rounded-lg font-montserrat font-semibold hover:shadow-lg transition-all"
              >
                Start Customizing
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight size={20} />
                </motion.div>
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 border-2 border-[var(--accent)] text-[var(--accent)] px-8 py-4 rounded-lg font-montserrat font-semibold hover:bg-[var(--accent)]/10 transition-all"
              >
                Browse Collection
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                >
                  <ArrowRight size={20} />
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            className="pt-8 mt-8 border-t border-[var(--border-soft)] space-y-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <p className="font-montserrat text-sm uppercase tracking-wider text-[var(--text-secondary)]">
              Trusted by Thousands Across India
            </p>
            <motion.div
              className="flex justify-center gap-8 flex-wrap"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ staggerChildren: 0.1, delayChildren: 0.5 }}
              viewport={{ once: true }}
            >
              {["Free Consultations", "Money-Back Guarantee", "30-Day Delivery", "Premium Materials"].map((item, idx) => (
                <motion.span
                  key={idx}
                  className="text-sm font-montserrat text-[var(--text-secondary)]"
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  viewport={{ once: true }}
                >
                  ✓ {item}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
