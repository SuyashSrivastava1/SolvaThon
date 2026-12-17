"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import rawCommitteeData from "@/data/committee.json";
import rawHostelTeam from "@/data/hostelTeam.json";

interface PersonCard {
  name: string;
  role: string;
  initial?: string;
  gradient?: string;
  email?: string;
  phone?: string;
  tag?: string;
  desc?: string;
  jurisdiction?: string;
  img?: string;
}

interface HostelTeamColumn {
  column: number;
  members: { name: string; role: string }[];
}

function getAvatarGradient(initial?: string, gradient?: string): string {
  if (gradient) {
    if (gradient.includes("#86efac")) return "linear-gradient(135deg, #86efac 0%, #4ade80 100%)";
    if (gradient.includes("#fed7aa")) return "linear-gradient(135deg, #fed7aa 0%, #fb923c 100%)";
    if (gradient.includes("#a5f3fc")) return "linear-gradient(135deg, #a5f3fc 0%, #2dd4bf 100%)";
  }
  return "linear-gradient(135deg, #a5f3fc 0%, #34d399 100%)";
}

export default function HostelTeamPage() {
  const { user, isAdmin } = useAuth();

  const committee = rawCommitteeData as unknown as {
    conveners?: PersonCard[];
    organizers?: PersonCard[];
    studentCoordinators?: PersonCard[];
    volunteersAndMarketing?: { name: string; regNo: string }[];
  };

  const conveners: PersonCard[] = Array.isArray(rawCommitteeData)
    ? (rawCommitteeData as unknown as PersonCard[])
    : committee.conveners || [];

  const organizers: PersonCard[] = committee.organizers || [];
  const studentCoordinators: PersonCard[] = committee.studentCoordinators || [];
  const volunteersAndMarketing = committee.volunteersAndMarketing || [];
  const hostelTeam: HostelTeamColumn[] = rawHostelTeam as HostelTeamColumn[];

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans selection:bg-cyan-500/30 py-10 sm:py-12 px-4 sm:px-6 lg:px-8 overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto space-y-14">
        {/* Navigation & Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-cyan-400 hover:text-cyan-300 transition-colors font-mono font-medium"
          >
            ← Back to Home
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/#faq"
              className="hidden sm:inline-flex text-xs font-mono text-slate-400 hover:text-white transition-colors"
            >
              FAQs
            </Link>
            <Link
              href="/rules"
              className="hidden sm:inline-flex text-xs font-mono text-slate-400 hover:text-white transition-colors"
            >
              Rules
            </Link>
            {isAdmin ? (
              <Link
                href="/admin"
                className="px-5 py-2 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 hover:to-pink-500 font-semibold text-xs rounded-xl transition-all shadow-md shadow-purple-500/20 text-white font-mono"
              >
                Admin Portal
              </Link>
            ) : user ? (
              <Link
                href="/profile"
                className="px-4 py-2 bg-white/10 hover:bg-white/15 rounded-xl text-xs font-mono transition-all text-white"
              >
                Team Dashboard
              </Link>
            ) : (
              <Link
                href="/register"
                className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 font-semibold text-xs rounded-xl transition-all shadow-md shadow-cyan-500/20 text-white font-mono"
              >
                Register
              </Link>
            )}
          </div>
        </div>

        {/* Page Title */}
        <div className="text-center max-w-3xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ fontFamily: "'Outfit', sans-serif" }}
            className="text-2xl sm:text-5xl md:text-6xl font-black tracking-tight text-white uppercase"
          >
            VIT Chennai Hostel Team
          </motion.h1>
        </div>

        {/* ── SECTION 1: CONVENER & CO-CONVENER (IMAGE 1) ── */}
        <div className="space-y-6">
          <div className="flex flex-col items-center sm:items-start">
            <h2
              style={{ fontFamily: "'Outfit', sans-serif" }}
              className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight"
            >
              Convener &amp; Co-Convener
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {conveners.map((convener, idx) => (
              <motion.div
                key={convener.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + idx * 0.08, ease: "easeOut" }}
                className="w-full md:w-[calc((100%-3rem)/3)] min-w-0 rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-center text-center bg-[#070c16]/80 border border-white/[0.08] hover:border-cyan-500/30 transition-all duration-300 min-h-[200px]"
              >
                {/* Circle Initial / Photo Avatar */}
                <div
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center font-bold text-xl sm:text-2xl text-slate-950 shadow-md mb-4 shrink-0 overflow-hidden relative border border-white/10"
                  style={{
                    borderRadius: "50%",
                    background: getAvatarGradient(convener.initial, convener.gradient),
                    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
                  }}
                >
                  {convener.img && !convener.img.includes("googleusercontent") ? (
                    <img
                      src={convener.img}
                      alt={convener.name}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: "50% 15%" }}
                    />
                  ) : (
                    convener.initial || convener.name.charAt(0)
                  )}
                </div>

                {/* Name */}
                <h3
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                  className="font-bold text-base sm:text-lg text-white tracking-tight"
                >
                  {convener.name}
                </h3>

                {/* Role */}
                <span
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  className="text-[11px] sm:text-xs font-semibold text-[#6ee7b7] tracking-wider uppercase mt-1.5 whitespace-pre-line leading-relaxed"
                >
                  {convener.role}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── SECTION 2: ORGANIZERS (IMAGE 2) ── */}
        {organizers.length > 0 && (
          <div className="space-y-6 pt-4">
            <div className="flex flex-col items-center sm:items-start">
              <h2
                style={{ fontFamily: "'Outfit', sans-serif" }}
                className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight"
              >
                Organizers
              </h2>
            </div>

            <div className="flex flex-wrap justify-center gap-6">
              {organizers.map((organizer, idx) => (
                <motion.div
                  key={organizer.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.06, ease: "easeOut" }}
                  className="w-full md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] min-w-0 rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-center text-center bg-[#070c16]/80 border border-white/[0.08] hover:border-cyan-500/30 transition-all duration-300 min-h-[200px]"
                >
                  {/* Circle Initial / Photo Avatar */}
                  <div
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center font-bold text-xl sm:text-2xl text-slate-950 shadow-md mb-4 shrink-0 overflow-hidden relative border border-white/10"
                    style={{
                      borderRadius: "50%",
                      background: getAvatarGradient(organizer.initial, organizer.gradient),
                      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
                    }}
                  >
                    {organizer.img && !organizer.img.includes("googleusercontent") ? (
                      <img
                        src={organizer.img}
                        alt={organizer.name}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: "50% 15%" }}
                      />
                    ) : (
                      organizer.initial || organizer.name.charAt(0)
                    )}
                  </div>

                  {/* Name */}
                  <h3
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                    className="font-bold text-base sm:text-lg text-white tracking-tight break-words max-w-full"
                  >
                    {organizer.name}
                  </h3>

                  {/* Role */}
                  <span
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="text-[11px] sm:text-xs font-semibold text-[#6ee7b7] tracking-wider uppercase mt-1.5"
                  >
                    {organizer.role}
                  </span>

                  {/* Email */}
                  {organizer.email && (
                    <a
                      href={`mailto:${organizer.email}`}
                      className="mt-3.5 inline-flex items-center justify-center text-xs text-slate-300 hover:text-white font-mono transition-colors max-w-full"
                    >
                      <span className="break-all min-w-0">{organizer.email}</span>
                    </a>
                  )}

                  {/* Phone */}
                  {organizer.phone && (
                    <a
                      href={`tel:${organizer.phone.replace(/[^0-9+]/g, "")}`}
                      className="mt-3.5 inline-flex items-center justify-center text-xs text-slate-300 hover:text-white font-mono transition-colors"
                    >
                      <span>{organizer.phone}</span>
                    </a>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* ── SECTION 3: STUDENT COORDINATORS (IMAGE 3) ── */}
        {studentCoordinators.length > 0 && (
          <div className="space-y-6 pt-4">
            <div className="flex flex-col items-center sm:items-start">
              <h2
                style={{ fontFamily: "'Outfit', sans-serif" }}
                className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight"
              >
                Student Coordinators
              </h2>
            </div>

            <div className="flex flex-wrap justify-center gap-6">
              {studentCoordinators.map((student, idx) => (
                <motion.div
                  key={student.name + idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.05, ease: "easeOut" }}
                  className="w-full md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] min-w-0 rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-center text-center bg-[#070c16]/80 border border-white/[0.08] hover:border-cyan-500/30 transition-all duration-300 min-h-[200px]"
                >
                  {/* Circle Initial / Photo Avatar */}
                  <div
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center font-bold text-xl sm:text-2xl text-slate-950 shadow-md mb-4 shrink-0 overflow-hidden relative border border-white/10"
                    style={{
                      borderRadius: "50%",
                      background: getAvatarGradient(student.initial, student.gradient),
                      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
                    }}
                  >
                    {student.img && !student.img.includes("googleusercontent") ? (
                      <img
                        src={student.img}
                        alt={student.name}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: "50% 15%" }}
                      />
                    ) : (
                      student.initial || student.name.charAt(0)
                    )}
                  </div>

                  {/* Name */}
                  <h3
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                    className="font-bold text-base sm:text-lg text-white tracking-tight"
                  >
                    {student.name}
                  </h3>

                  {/* Role */}
                  <span
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="text-[11px] sm:text-xs font-semibold text-[#6ee7b7] tracking-wider uppercase mt-1.5"
                  >
                    {student.role}
                  </span>

                  {/* Phone */}
                  {student.phone && (
                    <a
                      href={`tel:${student.phone.replace(/[^0-9+]/g, "")}`}
                      className="mt-3.5 inline-flex items-center justify-center text-xs text-slate-300 hover:text-white font-mono transition-colors"
                    >
                      <span>{student.phone}</span>
                    </a>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* ── SECTION 3B: VOLUNTEERS AND MARKETING TEAM ── */}
        {volunteersAndMarketing.length > 0 && (
          <div className="space-y-6 pt-6 border-t border-white/10">
            <div className="flex flex-col items-center sm:items-start gap-1">
              <h2
                style={{ fontFamily: "'Outfit', sans-serif" }}
                className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight"
              >
                Volunteers and Marketing Team
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-14">
              {volunteersAndMarketing.map((member) => (
                <div
                  key={member.regNo}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 sm:py-3.5 border-b border-white/[0.04] hover:bg-white/[0.03] px-3 rounded-lg transition-colors gap-1 sm:gap-4"
                >
                  <span
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 600,
                      fontSize: "clamp(0.92rem, 1.15vw, 1.05rem)",
                      color: "#f8fafc",
                    }}
                    className="break-words min-w-0"
                  >
                    {member.name}
                  </span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "clamp(0.78rem, 1vw, 0.88rem)",
                      color: "#64748b",
                      letterSpacing: "0.02em",
                    }}
                    className="sm:text-right sm:shrink-0"
                  >
                    {member.regNo}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SECTION 4: HOSTEL TEAM (IMAGE 4) ── */}
        <div className="space-y-8 pt-6 border-t border-white/10">
          <div className="flex flex-col items-center sm:items-start gap-1">
            <h2
              style={{ fontFamily: "'Outfit', sans-serif" }}
              className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight"
            >
              Hostel Team
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
            {hostelTeam.map((colGroup, colIdx) => (
              <div key={colIdx} className="flex flex-col">
                {colGroup.members.map((member, idx) => (
                  <motion.div
                    key={member.name + member.role}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: 0.15 + idx * 0.04,
                      ease: "easeOut",
                    }}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3.5 sm:py-4 border-b border-white/[0.04] hover:bg-white/[0.03] px-3 rounded-lg transition-colors gap-1 sm:gap-4"
                  >
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontWeight: 600,
                        fontSize: "clamp(0.92rem, 1.15vw, 1.05rem)",
                        color: "#f8fafc",
                      }}
                      className="break-words min-w-0"
                    >
                      {member.name}
                    </span>
                    <span
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "clamp(0.78rem, 1vw, 0.88rem)",
                        color: "#64748b",
                        letterSpacing: "0.02em",
                      }}
                      className="sm:text-right sm:shrink-0 break-words"
                    >
                      {member.role}
                    </span>
                  </motion.div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer className="pt-10 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>Solve-a-thon 2026-27 · VIT Chennai</span>
          </div>
          <span>© 2026 SOLVE-A-THON. ALL RIGHTS RESERVED.</span>
        </footer>
      </div>
    </div>
  );
}
