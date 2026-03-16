"use client"

import { motion } from "framer-motion"

export default function FooterParticles() {

  const particles = Array.from({ length: 15 })

  return (
    <div className="absolute inset-0 pointer-events-none">

      {particles.map((_, i) => (

        <motion.span
          key={i}
          className="absolute w-1 h-1 bg-yellow-400/40 rounded-full"
          initial={{ y: 200, opacity: 0 }}
          animate={{ y: -200, opacity: [0, 1, 0] }}
          transition={{
            duration: 8 + i,
            repeat: Infinity,
            delay: i * 0.4,
            ease: "linear"
          }}
          style={{ left: `${(i * 7) % 100}%` }}
        />

      ))}

    </div>
  )
}