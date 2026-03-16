"use client";

import { usePathname } from "next/navigation";

// User Header/Footer
import Header from "@/app/components/layout/Header";
import Footer from "@/app/components/layout/Footer";

// Admin Header/Footer
import AdminHeader from "@/app/components/admin/AdminHeader";
import AdminFooter from "@/app/components/admin/AdminFooter";

// Optional animation
import PageTransition from "@/app/components/layout/PageTransition";

// Chat (user only)
import ChatAssistant from "@/app/components/ui/ChatAssistant";

export default function AppChrome({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <>
      {/* Header */}
      {isAdmin ? <AdminHeader /> : <Header />}

      {/* Main Content */}
      <main className="min-h-screen overflow-x-hidden">
        <PageTransition>
          {children}
        </PageTransition>
      </main>

      {/* Footer */}
      {isAdmin ? <AdminFooter /> : <Footer />}

      {/* Chat only for USER pages */}
      {!isAdmin && <ChatAssistant />}
    </>
  );
}