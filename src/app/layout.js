// src/app/layout.js
import { Playfair_Display, Lora, Montserrat } from "next/font/google";
import "./globals.css";

import SplashScreen from "@/app/components/ui/SplashScreen";
import { ShopProvider } from "@/context/ShopContext";
import { AuthProvider } from "@/context/AuthContext";
import { SiteSettingsProvider } from "@/context/SiteSettingsContext";
import AppChrome from "@/app/components/layout/AppChrome";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "Chand Tailor",
  description: "Premium Tailoring Collection",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${playfair.variable} ${lora.variable} ${montserrat.variable} antialiased font-montserrat`}
      >
        <SplashScreen />

        <SiteSettingsProvider>
          <ShopProvider>
            <AuthProvider>
              <AppChrome>{children}</AppChrome>
            </AuthProvider>
          </ShopProvider>
        </SiteSettingsProvider>

      </body>
    </html>
  );
}