"use client"

import Link from "next/link"
import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"

export default function Hero() {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const y = useTransform(scrollYProgress, [0, 0.5], [0, 100])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.4,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: "easeOut" },
    },
  }

  const wordVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.5 + i * 0.1,
        duration: 0.8,
        ease: "easeOut",
      },
    }),
  }

  return (
    <motion.section
      ref={sectionRef}
      className="relative w-full min-h-[90vh] flex items-center justify-center text-center px-6 py-20 overflow-hidden"
      style={{ opacity, y }}
    >
      {/* Cinematic Background with Gradient Shift */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/8 via-[var(--bg-main)] to-purple-500/8"
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: "reverse",
        }}
      />

      {/* Dark overlay for contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--bg-main)]/20 z-5" />

      {/* Main Content */}
      <motion.div
        className="max-w-4xl relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Cinematic Title with Word-by-word Animation */}
        <motion.h1 className="font-playfair text-6xl md:text-8xl font-bold leading-tight text-[var(--text-primary)] mb-6">
          <motion.span className="block">
            {"Craft Your".split(" ").map((word, i) => (
              <motion.span
                key={i}
                custom={i}
                variants={wordVariants}
                className="inline-block mr-3"
              >
                {word}
              </motion.span>
            ))}
          </motion.span>
          <motion.span
            className="block text-[var(--accent)] mt-2"
            animate={{
              y: [0, -15, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            Perfect Story
          </motion.span>
        </motion.h1>

        {/* Animated Divider */}
        <motion.div
          className="h-1 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent my-8 mx-auto"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1, duration: 1.2 }}
          style={{ maxWidth: "200px" }}
        />

        {/* Subtitle with Gradient Text */}
        <motion.p
          className="font-lora text-lg md:text-2xl text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto leading-relaxed"
          variants={itemVariants}
        >
          Discover the art of premium custom tailoring. Every stitch tells a story of luxury, precision, and timeless elegance crafted exclusively for you.
        </motion.p>

        {/* CTA Buttons with Enhanced Hover */}
        <motion.div
          className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          variants={itemVariants}
        >
          <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.96 }}>
            <Link href="/collections">
              <motion.button
                className="btn-primary px-10 py-4 text-lg font-montserrat font-semibold uppercase tracking-wider relative overflow-hidden group"
                whileHover={{
                  boxShadow: "0 20px 40px rgba(56, 189, 248, 0.4)",
                }}
              >
                <span className="relative z-10">Explore Now</span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20"
                  animate={{ x: ["100%", "-100%"] }}
                  transition={{ duration: 0.5 }}
                />
              </motion.button>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.96 }}>
            <Link href="/customize">
              <motion.button
                className="px-10 py-4 text-lg font-montserrat font-semibold uppercase tracking-wider border-2 border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)]/10 rounded-lg transition relative overflow-hidden"
                whileHover={{
                  boxShadow: "0 20px 40px rgba(56, 189, 248, 0.2)",
                }}
              >
                <span className="relative z-10">Customize</span>
                <motion.div
                  className="absolute inset-0 bg-[var(--accent)] opacity-0 group-hover:opacity-10"
                  animate={{ scale: [1, 1.2] }}
                  transition={{ duration: 0.3 }}
                />
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="text-[var(--text-secondary)] text-sm font-montserrat tracking-widest uppercase">
            Scroll to Discover
          </div>
          <motion.div className="w-6 h-10 border-2 border-[var(--accent)] rounded-full flex justify-center mt-2 mx-auto">
            <motion.div
              className="w-1 h-2 bg-[var(--accent)] rounded-full mt-2"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Cinematic Floating Elements with Enhanced Animation */}
      <motion.div
        className="absolute top-40 right-20 w-64 h-64 rounded-full bg-gradient-to-br from-[var(--accent)]/20 to-transparent blur-3xl"
        animate={{
          y: [0, 40, 0],
          x: [0, 30, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full bg-gradient-to-tr from-purple-500/10 to-transparent blur-3xl"
        animate={{
          y: [0, -40, 0],
          x: [0, -30, 0],
          scale: [1.1, 1, 1.1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Additional ambient elements */}
      <motion.div
        className="absolute top-1/3 left-1/4 w-48 h-48 rounded-full bg-[var(--accent)]/5 blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5,
        }}
      />
    </motion.section>
  )
}
