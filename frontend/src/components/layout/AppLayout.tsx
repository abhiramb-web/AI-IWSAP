import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { MobileSidebar } from "./MobileSidebar";
import { Navbar } from "./Navbar";

/**
 * Shell used by every internal (authenticated) route. Public routes
 * (landing, login, register) render outside of this layout.
 *
 * Sidebar behavior is CSS-driven and breakpoint based:
 *  - below md (768px): sidebar hidden, replaced by the MobileSidebar drawer
 *  - md - lg (768-1023px): icon-only compact rail
 *  - lg+ (1024px+): full sidebar with labels
 */
export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Tablet: icon-only compact rail (768px - 1023px) */}
      <div className="hidden w-20 shrink-0 border-r border-border md:block lg:hidden">
        <div className="sticky top-0 h-screen">
          <Sidebar compact />
        </div>
      </div>

      {/* Desktop: full sidebar with labels (1024px+) */}
      <div className="hidden w-64 shrink-0 border-r border-border lg:block">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
      </div>

      <MobileSidebar open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main id="main-content" className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
