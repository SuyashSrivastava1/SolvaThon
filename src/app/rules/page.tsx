"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function RulesPage() {
  const { user, isAdmin } = useAuth();

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans selection:bg-cyan-500/30 py-10 sm:py-14 px-4 sm:px-6 lg:px-8 overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto space-y-10">
        {/* Navigation & Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors">
            ← Back to Home
          </Link>
          <div className="flex items-center gap-4">
            {isAdmin ? (
              <Link href="/admin" className="px-4 py-2 bg-purple-500 hover:bg-purple-400 font-semibold text-sm rounded-xl transition-colors text-white">
                Admin Portal
              </Link>
            ) : user ? (
              <Link href="/profile" className="px-4 py-2 bg-white/10 hover:bg-white/15 rounded-xl text-sm transition-colors">
                Team Dashboard
              </Link>
            ) : (
              <Link
                href="/register"
                className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm rounded-xl transition-colors"
              >
                Register / Login
              </Link>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-snug">
            Rules &amp; Regulations
          </h1>
          <p className="text-slate-400 max-w-2xl text-sm sm:text-base leading-relaxed">
            Please review the residential policies, team configurations, and code freeze standards before registering.
          </p>
        </div>

        {/* Rules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Rule 1 */}
          <div className="bg-[#090d16] border border-white/10 rounded-2xl p-5 sm:p-7 hover:border-white/20 transition-colors">
            <div className="space-y-2 min-w-0">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">RULE 01</span>
              <h2 className="text-xl font-bold text-white leading-snug">Exclusively for VIT Hostel Residents</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Only students actively residing in VIT hostel blocks with verified hostel allotments are permitted to participate. Day scholars and non-hostellites cannot participate due to overnight security protocols, physical access restrictions, and hostel warden roll call procedures.
              </p>
            </div>
          </div>

          {/* Rule 2 */}
          <div className="bg-[#090d16] border border-white/10 rounded-2xl p-5 sm:p-7 hover:border-white/20 transition-colors">
            <div className="space-y-2 min-w-0">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">RULE 02</span>
              <h2 className="text-xl font-bold text-white leading-snug">2 to 5 Members Cap per Team</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Teams must consist of at least 2 member and no more than 5 members. Inter-block teams across Men&apos;s and Ladies&apos; blocks are permitted for collaborative development, but overnight lodging remains strictly confined to the allotted hackathon venue and respective hostel rooms.
              </p>
            </div>
          </div>

          {/* Rule 3 */}
          <div className="bg-[#090d16] border border-white/10 rounded-2xl p-5 sm:p-7 hover:border-white/20 transition-colors">
            <div className="space-y-2 min-w-0">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">RULE 03</span>
              <h2 className="text-xl font-bold text-white leading-snug">Mandatory Attendance &amp; Roll Calls</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Physical presence is mandatory during scheduled check-in stations. Teams with absent or unverified members will be disqualified from final jury pitching.
              </p>
            </div>
          </div>

          {/* Rule 4 */}
          <div className="bg-[#090d16] border border-white/10 rounded-2xl p-5 sm:p-7 hover:border-white/20 transition-colors">
            <div className="space-y-2 min-w-0">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">RULE 04</span>
              <h2 className="text-xl font-bold text-white leading-snug">Original Development &amp; GitHub Commits</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                All solution code, hardware firmware, and AI architectures must be created during the official hackathon hacking window. Pre-built entire applications are strictly disallowed. Strict commit freeze occurs at 1:00 PM on Day 2 before jury evaluations begin.
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-[#090d16] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Ready to Build for Your Hostel?</h2>
            <p className="text-slate-400 text-sm max-w-xl">
              Log in with your official VIT Google account, register your hostel room &amp; mess details, and invite your teammates.
            </p>
          </div>
          <Link
            href={isAdmin ? "/admin" : user ? "/profile" : "/register"}
            className="px-6 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm rounded-xl transition-colors shrink-0 text-center"
          >
            {isAdmin ? "Open Admin Portal" : user ? "Go to Dashboard" : "Register / Login"}
          </Link>
        </div>
      </div>
    </div>
  );
}
