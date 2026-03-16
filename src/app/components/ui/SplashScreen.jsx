"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // ✅ blur background while splash is visible
    document.body.classList.add("splash-active");

    const timer = setTimeout(() => {
      setIsVisible(false);
      document.body.classList.remove("splash-active");
    }, 2500);

    return () => {
      clearTimeout(timer);
      document.body.classList.remove("splash-active");
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        delayChildren: 0.2,
      },
    },
    exit: {
      opacity: 0,
      transition: { duration: 0.5 },
    },
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 50,
        damping: 8,
      },
    },
  };

  const lineVariants = {
    hidden: { scaleX: 0 },
    visible: {
      scaleX: 1,
      transition: { duration: 1.2, ease: "easeInOut" },
    },
  };

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          className="fixed inset-0 bg-gradient-to-br from-[var(--bg-main)] via-[var(--bg-main)] to-[var(--accent)]/5 flex items-center justify-center z-[99999] backdrop-blur-sm"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* ✅ Animated Background Orbs */}
          <motion.div
            className="absolute top-20 right-40 w-64 h-64 bg-[var(--accent)]/10 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-20 left-40 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 5, repeat: Infinity, delay: 0.5 }}
          />

          {/* ✅ Brand Name Animation */}
          <motion.div className="text-center">
            <motion.div className="flex items-center justify-center gap-1 mb-8">
              {["C", "H", "A", "N", "D"].map((letter, idx) => (
                <motion.span
                  key={idx}
                  className="font-playfair text-6xl md:text-8xl font-bold text-[var(--text-primary)]"
                  variants={letterVariants}
                >
                  {letter}
                </motion.span>
              ))}
            </motion.div>

            {/* ✅ Tagline */}
            <motion.p
              className="font-lora text-xl md:text-2xl text-[var(--text-secondary)] mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.8 }}
            >
              PREMIUM TAILORING CRAFT
            </motion.p>

            {/* ✅ Elegant Line */}
            <motion.div
              className="h-0.5 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent"
              variants={lineVariants}
              style={{ width: "200px", margin: "0 auto" }}
            />

            {/* ✅ Loading Indicator */}
            <motion.div
              className="mt-8 flex items-center justify-center gap-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2 }}
            >
              {[0, 1, 2].map((idx) => (
                <motion.div
                  key={idx}
                  className="w-2 h-2 rounded-full bg-[var(--accent)]"
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: idx * 0.2,
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}