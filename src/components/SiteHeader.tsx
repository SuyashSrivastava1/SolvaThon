"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const SECTION_LINKS = [
  { l: "Problem Statements", id: "problems" },
  { l: "Timeline", id: "timeline" },
  { l: "Committee", id: "committee" },
  { l: "Prizes", id: "prizes" },
  { l: "FAQ", id: "faq" },
];

const PAGE_LINKS = [
  { label: "Hostel Team", href: "/hostel-team" },
  { label: "Rules", href: "/rules" },
];

export default function SiteHeader() {
  const { user, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const [isMinimalSubdomain, setIsMinimalSubdomain] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isProfilePage = pathname === "/profile" || pathname?.startsWith("/profile/");

  const handleSignOut = async () => {
    await logout(isProfilePage ? "sign_out" : undefined);
  };

  useEffect(() => {
    const host = window.location.hostname.toLowerCase();
    if (
      host.startsWith("timer.") ||
      host.startsWith("timer-") ||
      host.startsWith("button.") ||
      host.startsWith("button-")
    ) {
      const t = setTimeout(() => setIsMinimalSubdomain(true), 0);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    const handlePopState = () => setMobileMenuOpen(false);
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  const isHiddenRoute =
    isMinimalSubdomain ||
    pathname === "/timer" ||
    pathname?.startsWith("/timer/") ||
    pathname === "/launch" ||
    pathname?.startsWith("/launch/");

  if (isHiddenRoute) {
    return null;
  }

  const isHomePage = pathname === "/";

  const ctaHref = isAdmin ? "/admin" : user ? "/profile" : "/register";
  const ctaLabel = isAdmin ? "Admin Portal" : user ? "Dashboard" : "Register / Login";
  const ctaStyle: React.CSSProperties = {
    background: isAdmin
      ? "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)"
      : "linear-gradient(135deg, #38bdf8 0%, #22d3ee 100%)",
    color: isAdmin ? "#ffffff" : "#030712",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    boxShadow: isAdmin
      ? "0 0 24px rgba(168,85,247,0.35)"
      : "0 0 24px rgba(56,189,248,0.3)",
  };

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const wasDrawerOpen = mobileMenuOpen;
    setMobileMenuOpen(false);
    if (isHomePage) {
      e.preventDefault();
      if (wasDrawerOpen) {
        // Wait a tick for useEffect cleanup to restore body scroll before smooth-scrolling
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <>
      <header data-site-header="true" className="sticky top-0 w-full z-50 bg-[#030712]/95 backdrop-blur-2xl border-b border-white/10">
        <div className="h-14 sm:h-16 max-w-[1400px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Solve-a-thon logo first, then VIT Chennai logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
              <img
                src="/logo.png"
                alt="Solve-a-thon Logo"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain transition-transform group-hover:scale-105 shrink-0"
              />
              <div className="hidden sm:flex flex-col leading-none">
                <span
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontWeight: 700,
                    fontSize: 15,
                    color: "#e2e8f0",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Solve-a-thon
                </span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 600,
                    fontSize: 10.5,
                    color: "#94a3b8",
                    letterSpacing: "0.05em",
                  }}
                >
                  2027
                </span>
              </div>
            </Link>

            <span className="h-6 sm:h-8 w-px bg-white/15 shrink-0" aria-hidden="true" />

            <Link href="/" className="flex items-center shrink-0">
              <img
                src="/vit-logo.png"
                alt="VIT Chennai Logo"
                className="h-6 sm:h-8 md:h-9 w-auto object-contain shrink-0 opacity-95"
              />
            </Link>
          </div>

          {/* Center Navigation Links (Landing Page Only) */}
          {isHomePage && (
            <nav className="hidden xl:flex items-center gap-5 2xl:gap-6">
              {SECTION_LINKS.map((n) => (
                <Link
                  key={n.id}
                  href={`/#${n.id}`}
                  onClick={(e) => handleSectionClick(e, n.id)}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 14,
                    fontWeight: 500,
                    color: "#94a3b8",
                    transition: "color 0.2s",
                  }}
                  className="hover:!text-slate-100 whitespace-nowrap"
                >
                  {n.l}
                </Link>
              ))}
              {PAGE_LINKS.map((page) => (
                <Link
                  key={page.href}
                  href={page.href}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 14,
                    fontWeight: 500,
                    color: "#94a3b8",
                  }}
                  className="hover:!text-slate-100 transition-colors whitespace-nowrap"
                >
                  {page.label}
                </Link>
              ))}
            </nav>
          )}

          {/* Right Action: CTA + Mobile Menu on Landing Page, Sign Out on Signed-In Register/Profile Pages */}
          {isHomePage ? (
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href={ctaHref}
                className="inline-flex items-center justify-center px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl font-semibold text-xs sm:text-[15px] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap"
                style={ctaStyle}
              >
                {ctaLabel}
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                </svg>
              </button>
            </div>
          ) : isProfilePage && user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 bg-white/10 hover:bg-red-500/20 hover:text-red-300 text-white/80 rounded-xl text-xs font-semibold transition-all border border-transparent hover:border-red-500/30 cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          ) : pathname === "/register" && user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          ) : null}
        </div>
      </header>

      {/* Mobile / Narrow-Screen Slide-Out Nav Drawer (Rendered Outside backdrop-filter header) */}
      {isHomePage && (
        <>
          <div
            onClick={() => setMobileMenuOpen(false)}
            className={`xl:hidden fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
              mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
            aria-hidden="true"
          />

          <aside
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            aria-hidden={!mobileMenuOpen}
            className={`xl:hidden fixed inset-y-0 right-0 z-[70] w-3/4 bg-[#030712]/[0.97] backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
              mobileMenuOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
            }`}
          >
            <div className="h-14 sm:h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="Solve-a-thon Logo"
                  className="w-7 h-7 object-contain shrink-0"
                />
                <span
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontWeight: 700,
                    fontSize: 15,
                    color: "#e2e8f0",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Solve-a-thon 2027
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                tabIndex={mobileMenuOpen ? 0 : -1}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close navigation menu"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-5 py-4 flex flex-col">
              {SECTION_LINKS.map((n) => (
                <Link
                  key={n.id}
                  href={`/#${n.id}`}
                  onClick={(e) => handleSectionClick(e, n.id)}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 15,
                    fontWeight: 500,
                  }}
                  className="py-3.5 border-b border-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  {n.l}
                </Link>
              ))}
              {PAGE_LINKS.map((page) => (
                <Link
                  key={page.href}
                  href={page.href}
                  onClick={() => setMobileMenuOpen(false)}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 15,
                    fontWeight: 500,
                  }}
                  className="py-3.5 border-b border-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  {page.label}
                </Link>
              ))}
            </nav>

            <div className="px-5 py-5 border-t border-white/10 shrink-0">
              <Link
                href={ctaHref}
                onClick={() => setMobileMenuOpen(false)}
                tabIndex={mobileMenuOpen ? 0 : -1}
                className="w-full inline-flex items-center justify-center px-5 py-3 rounded-xl font-semibold text-sm transition-all active:scale-[0.98]"
                style={ctaStyle}
              >
                {ctaLabel}
              </Link>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
