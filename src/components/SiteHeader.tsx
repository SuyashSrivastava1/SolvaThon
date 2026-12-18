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

export default function SiteHeader() {
  const { user, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const [isMinimalSubdomain, setIsMinimalSubdomain] = useState(false);

  const handleSignOut = async () => {
    await logout();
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

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (isHomePage) {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header data-site-header="true" className="sticky top-0 w-full z-50 bg-[#030712]/95 backdrop-blur-2xl border-b border-white/10">
      <div className="h-14 sm:h-16 max-w-[1400px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-4">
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
            <Link
              href="/hostel-team"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 14,
                fontWeight: 500,
                color: "#94a3b8",
              }}
              className="hover:!text-slate-100 transition-colors whitespace-nowrap"
            >
              Hostel Team
            </Link>
            <Link
              href="/rules"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 14,
                fontWeight: 500,
                color: "#94a3b8",
              }}
              className="hover:!text-slate-100 transition-colors whitespace-nowrap"
            >
              Rules
            </Link>
          </nav>
        )}

        {/* Right Action: CTA on Landing Page, Plain-Text Sign Out on Signed-In Register Page */}
        {isHomePage ? (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={isAdmin ? "/admin" : user ? "/profile" : "/register"}
              className="inline-flex items-center justify-center px-3.5 sm:px-5 py-2 rounded-xl font-semibold text-xs sm:text-[15px] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap"
              style={{
                background: isAdmin
                  ? "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)"
                  : "linear-gradient(135deg, #38bdf8 0%, #22d3ee 100%)",
                color: isAdmin ? "#ffffff" : "#030712",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxShadow: isAdmin
                  ? "0 0 24px rgba(168,85,247,0.35)"
                  : "0 0 24px rgba(56,189,248,0.3)",
              }}
            >
              {isAdmin ? "Admin Portal" : user ? "Dashboard" : "Register / Login"}
            </Link>
          </div>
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
  );
}
