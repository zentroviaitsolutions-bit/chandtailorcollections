"use client"

import { useMemo } from "react"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react"
import { motion } from "framer-motion"
import FooterParticles from "@/app/components/ui/FooterParticles"

export default function Footer() {

  const { settings } = useSiteSettings()
  const social = settings?.social || {}

  // create stable particle positions (no Math.random during render)
  const particles = useMemo(() => {
    return new Array(15).fill(0).map((_, i) => ({
      left: (i * 7) % 100
    }))
  }, [])

  return (
    <footer className="relative mt-32 overflow-hidden border-t border-white/10 bg-[var(--bg-footer)] backdrop-blur-xl">

      {/* background particles component */}
      <FooterParticles />

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p, i) => (
          <motion.span
            key={i}
            className="absolute w-1 h-1 bg-yellow-400/40 rounded-full"
            initial={{ y: 200, opacity: 0 }}
            animate={{
              y: -200,
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 8 + i,
              repeat: Infinity,
              delay: i * 0.4,
              ease: "linear",
            }}
            style={{
              left: `${p.left}%`,
            }}
          />
        ))}
      </div>

      {/* Gold top border */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-yellow-400 to-transparent animate-pulse" />

      <div className="relative max-w-[1400px] mx-auto px-6 md:px-16 py-16 grid md:grid-cols-3 gap-12 text-sm">

        {/* Brand */}
        <div>

          <h2 className="text-2xl font-semibold mb-4 tracking-wide">
            {settings?.storeName || "Chand Tailor"}
          </h2>

          <p className="text-[var(--text-secondary)] mb-8 max-w-sm">
            {settings?.brandTagline || "Premium Custom Tailoring"}
          </p>

          {/* Social icons */}
          <div className="flex gap-5">

            {social.instagram && (
              <motion.a
                whileHover={{ y: -6, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 200 }}
                href={social.instagram}
                target="_blank"
                className="w-12 h-12 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-lg hover:shadow-[0_0_20px_rgba(255,215,0,0.35)]"
              >
                <Instagram size={20}/>
              </motion.a>
            )}

            {social.facebook && (
              <motion.a
                whileHover={{ y: -6, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 200 }}
                href={social.facebook}
                target="_blank"
                className="w-12 h-12 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-lg hover:shadow-[0_0_20px_rgba(255,215,0,0.35)]"
              >
                <Facebook size={20}/>
              </motion.a>
            )}

            {social.youtube && (
              <motion.a
                whileHover={{ y: -6, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 200 }}
                href={social.youtube}
                target="_blank"
                className="w-12 h-12 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-lg hover:shadow-[0_0_20px_rgba(255,215,0,0.35)]"
              >
                <Youtube size={20}/>
              </motion.a>
            )}

            {social.twitter && (
              <motion.a
                whileHover={{ y: -6, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 200 }}
                href={social.twitter}
                target="_blank"
                className="w-12 h-12 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-lg hover:shadow-[0_0_20px_rgba(255,215,0,0.35)]"
              >
                <Twitter size={20}/>
              </motion.a>
            )}

          </div>

        </div>

        {/* Quick Links */}
        <div>

          <h3 className="font-semibold mb-5 text-lg">Quick Links</h3>

          <ul className="space-y-3 text-[var(--text-secondary)]">

            {["Collections","Customize","Appointments","Contact"].map((link)=>(
              <li
                key={link}
                className="relative cursor-pointer w-fit group"
              >
                {link}

                <span className="absolute left-0 -bottom-1 h-[1px] w-0 bg-yellow-400 transition-all duration-500 group-hover:w-full"/>
              </li>
            ))}

          </ul>

        </div>

        {/* Contact */}
        <div>

          <h3 className="font-semibold mb-5 text-lg">Contact</h3>

          <p className="text-[var(--text-secondary)] leading-7">

            {settings?.storeName || "Chand Tailor Studio"}
            <br/>

            {settings?.address || "India"}
            <br/>

            {settings?.phone || "+91 XXXXX XXXXX"}

          </p>

        </div>

      </div>

      {/* Luxury divider */}
      <div className="relative h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      {/* Bottom */}
      <div className="text-center py-6 text-xs text-[var(--text-secondary)]">

        © {new Date().getFullYear()} {settings?.storeName || "Chand Tailor"}.
        All rights reserved.

      </div>

    </footer>
  )
}