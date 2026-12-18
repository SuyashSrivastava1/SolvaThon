"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { getParticipantCount } from '@/actions/stats';
import { getSystemSettings } from '@/actions/team';
import { useAuth } from '@/context/AuthContext';
import problemStatements from '@/data/problemStatements.json';
import { themes } from '@/data/themes';
import committeeMembers from '@/data/committee.json';
import timelineMilestones from '@/data/timeline.json';
import chiefGuest from '@/data/chiefGuest.json';
import prizes from '@/data/prizes.json';
import faqs from '@/data/faqs.json';
import { getPosterUrl } from '@/lib/posters';
import { calcCountdownSnapshot, type CountdownSnapshot } from '@/lib/countdown';

export type { CountdownSnapshot };

/* ═══════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════ */

/** Live countdown to Target Date initialized from SSR snapshot (zero 00 flash) */
function useCountdown(target: Date, initialSnapshot: CountdownSnapshot) {
  const calc = useCallback(() => calcCountdownSnapshot(target), [target]);

  const [t, setT] = useState<CountdownSnapshot>(initialSnapshot);
  useEffect(() => {
    const syncId = setTimeout(() => setT(calc()), 0);
    const id = setInterval(() => setT(calc()), 1000);
    return () => {
      clearTimeout(syncId);
      clearInterval(id);
    };
  }, [calc]);
  return t;
}

/** Smooth animated number counter initialized with SSR count */
function useAnimatedNumber(target: number, initialValue: number, duration = 1200) {
  const [val, setVal] = useState(initialValue);
  const rafRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(initialValue);

  useEffect(() => {
    if (target === 0 || target === val) return;
    fromRef.current = val;
    startRef.current = null;

    const step = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(fromRef.current + (target - fromRef.current) * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return val;
}

/* ═══════════════════════════════════════════
   ANIMATION VARIANTS
   ═══════════════════════════════════════════ */
const staggerContainer: Variants = {
  hidden: {
    opacity: 0,
    transition: {
      duration: 0.35,
      ease: "easeInOut",
      staggerChildren: 0,
    },
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.4,
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const fadeItem: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
    transition: {
      duration: 0.25,
      ease: "easeInOut",
    },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const popCard: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.88,
    y: 20,
    transition: {
      duration: 0.25,
      ease: "easeInOut",
    },
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 20,
      mass: 0.8,
    },
  },
};

/* ═══════════════════════════════════════════
   SCROLL-AWARE FADE SECTION
   ═══════════════════════════════════════════ */
function ScrollFadeSection({
  as: Component = 'section',
  children,
  className,
  id,
  style,
  thresholdPx = 50,
  variants = staggerContainer,
  initialVisible = false,
}: {
  as?: 'section' | 'div';
  children: React.ReactNode;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  thresholdPx?: number;
  variants?: Variants;
  initialVisible?: boolean;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const divRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(initialVisible);

  useEffect(() => {
    const el = Component === 'div' ? divRef.current : sectionRef.current;
    if (!el) return;

    const check = () => {
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const shouldBeVisible = rect.top < windowHeight - thresholdPx;
      setIsInView(shouldBeVisible);
    };

    check();

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          check();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [Component, thresholdPx]);

  if (Component === 'div') {
    return (
      <motion.div
        ref={divRef}
        variants={variants}
        initial={initialVisible ? "visible" : "hidden"}
        animate={isInView ? "visible" : "hidden"}
        className={className}
        id={id}
        style={style}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.section
      ref={sectionRef}
      variants={variants}
      initial={initialVisible ? "visible" : "hidden"}
      animate={isInView ? "visible" : "hidden"}
      className={className}
      id={id}
      style={style}
    >
      {children}
    </motion.section>
  );
}

/* ═══════════════════════════════════════════
   COUNTDOWN TIMER COMPONENT
   ═══════════════════════════════════════════ */
function GDGTimer({ timeLeft }: { timeLeft: CountdownSnapshot }) {
  const units = [
    { value: String(timeLeft.days).padStart(2, '0'), label: 'Days' },
    { value: String(timeLeft.hours).padStart(2, '0'), label: 'Hours' },
    { value: String(timeLeft.minutes).padStart(2, '0'), label: 'Minutes' },
    { value: String(timeLeft.seconds).padStart(2, '0'), label: 'Seconds' },
  ];

  return (
    <div className="w-full flex items-center justify-center select-none py-3 sm:py-4 px-2" suppressHydrationWarning>
      <div className="relative w-full max-w-[820px]" suppressHydrationWarning>
        {/* Multi-directional clockwise + anti-clockwise radiating light perimeter */}
        <div className="timer-aura-shell" aria-hidden="true">
          <div className="timer-aura-clip">
            <div className="timer-aura-cw" />
          </div>
          <div className="timer-aura-clip">
            <div className="timer-aura-ccw" />
          </div>
        </div>

        {/* Crisp luminous 1.5px gradient rim around matte dark box */}
        <div className="timer-rim-shell relative z-10 shadow-[0_16px_40px_rgba(0,0,0,0.65)]" suppressHydrationWarning>
          <div className="timer-rim-glow" aria-hidden="true" />
          <div
            className="relative z-10 rounded-[calc(1.5rem-1.5px)] sm:rounded-[calc(1.75rem-1.5px)] px-4 py-3.5 sm:px-9 sm:py-5 md:px-11 md:py-5 flex items-center justify-evenly gap-1 sm:gap-3"
            style={{
              background: 'linear-gradient(165deg, #0b0e17 0%, #05070c 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
            suppressHydrationWarning
          >
            {units.map((unit, idx) => (
              <React.Fragment key={unit.label}>
                <div className="flex flex-col items-center min-w-[2.9rem] sm:min-w-[5rem] md:min-w-[6rem]" suppressHydrationWarning>
                  <div
                    className="tabular-nums tracking-tight leading-none flex items-baseline font-light"
                    style={{
                      fontFamily: "'Inter', 'Plus Jakarta Sans', sans-serif",
                      fontSize: 'clamp(2.1rem, 6.8vw, 5.75rem)',
                    }}
                    suppressHydrationWarning
                  >
                    <span className="text-slate-100" suppressHydrationWarning>{unit.value[0]}</span>
                    <span className="text-slate-400" suppressHydrationWarning>{unit.value[1]}</span>
                  </div>
                  <span
                    className="mt-1.5 text-[9px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {unit.label}
                  </span>
                </div>
                {idx < units.length - 1 && (
                  <span
                    className="text-slate-500/75 font-light leading-none -mt-4 sm:-mt-5 select-none"
                    style={{ fontSize: 'clamp(1.65rem, 5vw, 4.25rem)' }}
                    aria-hidden="true"
                  >
                    :
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   THEME MARQUEE CARD
   ═══════════════════════════════════════════ */
function ThemeMarqueeCard({ theme }: { theme: (typeof themes)[number] }) {
  return (
    <Link
      href={`/themes/${theme.slug}`}
      className="ps-banner group cursor-pointer block"
    >
      {/* Front state: Clean Title */}
      <div className="ps-front z-10">
        <span className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase mb-2 text-slate-400">
          Theme 0{theme.number}
        </span>
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 800,
            lineHeight: 1.32,
            color: '#f1f5f9',
          }}
          className="px-2 line-clamp-4 text-center text-[15.5px] sm:text-[17.5px]"
        >
          {theme.title}
        </h3>
      </div>

      {/* Hover state: Clean Centered Title + Short Description */}
      <div className="ps-desc-container z-10">
        <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 16, lineHeight: 1.3, color: '#f8fafc', marginBottom: '0.4rem' }}>
          {theme.shortTitle}
        </h3>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12.5, lineHeight: 1.5, color: '#cbd5e1', marginBottom: '0.6rem' }} className="line-clamp-4">
          {theme.description}
        </p>
        <span className="text-[12px] font-mono font-bold text-slate-200 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          View Problem Statements →
        </span>
      </div>
    </Link>
  );
}

/* ═══════════════════════════════════════════
   MAIN CLIENT COMPONENT
   ═══════════════════════════════════════════ */
interface HomeClientProps {
  initialTargetDate: string;
  initialParticipantCount: number;
  initialCountdown: CountdownSnapshot;
}

export default function HomeClient({
  initialTargetDate,
  initialParticipantCount,
  initialCountdown,
}: HomeClientProps) {
  const { user, isAdmin } = useAuth();
  const [targetDate, setTargetDate] = useState<Date>(() => new Date(initialTargetDate));
  const timeLeft = useCountdown(targetDate, initialCountdown);

  const [rawCount, setRawCount] = useState(initialParticipantCount);
  const participantCount = useAnimatedNumber(rawCount, initialParticipantCount);

  const [activeModalPS, setActiveModalPS] = useState<typeof problemStatements[0] | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  // Close modal on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalPS(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Keep live target date synced with any admin updates
  useEffect(() => {
    getSystemSettings().then((res) => {
      if (res?.targetDate) {
        try {
          localStorage.setItem('solvathon_target_date', res.targetDate);
        } catch { }
        setTargetDate(new Date(res.targetDate));
      }
    }).catch(() => { });
  }, []);

  // Live participant count polling
  useEffect(() => {
    const fetch_ = async () => {
      const c = await getParticipantCount();
      setRawCount(c < 100 ? 100 : c);
    };
    const id = setInterval(fetch_, 30000);
    return () => clearInterval(id);
  }, []);

  // Support direct section deep-linking via query parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reason') === 'session_expired') {
      window.history.replaceState({}, '', window.location.pathname);
      const t = setTimeout(() => setSessionExpiredNotice(true), 0);
      return () => clearTimeout(t);
    }
    const sec = params.get('section');
    if (sec) {
      const t = setTimeout(() => {
        document.getElementById(sec)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }, 50);
      return () => clearTimeout(t);
    }
  }, []);

  return (
    <>
      {/* Session Expired Banner Notification */}
      {sessionExpiredNotice && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%] bg-[#030712]/95 border border-amber-500/40 text-amber-200 backdrop-blur-2xl px-4 py-3.5 rounded-2xl shadow-[0_10px_35px_rgba(245,158,11,0.2)] flex items-center justify-between gap-3 animate-fadeIn">
          <div>
            <p className="text-xs font-bold text-white">Session Expired</p>
            <p className="text-[11px] text-amber-200/80 font-mono">You have been safely returned to the home screen. Sign in anytime when ready.</p>
          </div>
          <button
            type="button"
            onClick={() => setSessionExpiredNotice(false)}
            className="text-white/50 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0 text-xs font-mono"
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <main className="w-full bg-[#030712] overflow-x-clip">
        <div className="flex flex-col w-full">

          {/* ════════ HERO SECTION ════════ */}
          <ScrollFadeSection
            id="hero"
            initialVisible={true}
            className="relative w-full min-h-[calc(100vh-3.5rem)] sm:min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] flex flex-col justify-between pt-4 sm:pt-7 pb-3 sm:pb-5 overflow-hidden"
          >
            {/* Subtle top surface tint */}
            <div className="absolute inset-x-0 top-0 h-[420px] pointer-events-none" style={{ background: 'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(56,189,248,0.06) 0%, transparent 75%)' }} />

            <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col justify-between h-full flex-1">
              {/* Top Row: Left Side (Text & CTAs) and Right Side (2x2 Stat Cards) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto pt-2 sm:pt-4">
                {/* Left Side: Larger Single-Line Headline & Increased Line Spacing */}
                <div className="lg:col-span-8 flex flex-col items-start text-left gap-5 sm:gap-7 min-w-0">
                  {/* Eyebrow */}
                  <motion.span variants={fadeItem} className="text-xs sm:text-sm tracking-[0.16em]" style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: '#67e8f9', textTransform: 'uppercase' }}>
                    VIT Chennai · Hostellite Hackathon
                  </motion.span>

                  {/* Larger Single-Line Title */}
                  <motion.div variants={fadeItem} className="max-w-full">
                    <h1
                      style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.06 }}
                      className="hero-main-title whitespace-nowrap inline-flex items-baseline gap-x-1.5 sm:gap-x-3.5"
                    >
                      <span>
                        <span className="text-white">SOLVE</span>
                        <span className="text-cyan-400">-A-</span>
                        <span className="text-white">THON</span>
                      </span>
                      <span className="text-slate-300">2027</span>
                    </h1>
                  </motion.div>

                  {/* Subtitle / Tagline */}
                  <motion.p variants={fadeItem} className="max-w-2xl text-sm sm:text-[16.5px]" style={{ fontFamily: "'Inter', sans-serif", lineHeight: 1.85, color: '#94a3b8' }}>
                    VIT Chennai&apos;s premier hackathon exclusively for hostellites. 24 hours of nocturnal engineering, distributed systems, and real campus challenges.
                  </motion.p>

                  {/* Event Date, Time & Venue */}
                  <motion.div
                    variants={fadeItem}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:text-[17px] font-medium text-slate-200 leading-relaxed"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    <span><span className="text-slate-400">Date:</span> January 8 and 9</span>
                    <span className="text-slate-600 hidden sm:inline">·</span>
                    <span><span className="text-slate-400">Time:</span> 4:00 PM onwards</span>
                    <span className="text-slate-600 hidden sm:inline">·</span>
                    <span><span className="text-slate-400">Venue:</span> MG Auditorium</span>
                  </motion.div>

                  {/* CTAs */}
                  <motion.div variants={fadeItem} className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-2">
                    <Link
                      href={isAdmin ? "/admin" : user ? "/profile" : "/register"}
                      className={`inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-bold transition-colors text-sm sm:text-base ${
                        isAdmin
                          ? 'bg-purple-500 hover:bg-purple-400 text-white'
                          : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                      }`}
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {isAdmin ? "Open Admin Portal" : user ? "Go to Dashboard" : "Register Now"}
                    </Link>
                    <a
                      href="#problems"
                      onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); document.getElementById('problems')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                      className="inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] font-semibold transition-colors text-sm sm:text-base text-slate-200"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      View Challenges
                    </a>
                  </motion.div>
                </div>

                {/* Right Side: Clean 2x2 Metric Grid */}
                <div className="lg:col-span-4 grid grid-cols-2 gap-px bg-white/10 border border-white/10 rounded-xl overflow-hidden w-full max-w-[420px] lg:max-w-none mx-auto">
                  {[
                    { val: `${Math.max(100, participantCount)}+`, label: 'Registered' },
                    { val: '24h', label: 'Hackathon' },
                    { val: 'VIT', label: 'Chennai' },
                    { val: '₹1L+', label: 'Prizes' },
                  ].map((s) => (
                    <motion.div
                      variants={popCard}
                      key={s.label}
                      className="p-5 sm:p-6 flex flex-col items-center justify-center gap-1.5 bg-[#030712] min-w-0"
                    >
                      <span className="text-2xl sm:text-[32px]" style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.03em', lineHeight: 1 }}>{s.val}</span>
                      <span className="text-[11px] sm:text-xs" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, color: '#94a3b8' }}>{s.label}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Bottom Row: Full-Width Live Timer Display */}
              <motion.div
                variants={fadeItem}
                className="w-full pt-4 sm:pt-6 pb-2 sm:pb-3 mt-auto"
              >
                {/* Centered 'Registration Ends in' header */}
                <div className="w-full flex items-center justify-center gap-3 sm:gap-5 pb-2 px-1 sm:px-2">
                  <div className="h-[1px] flex-1 max-w-[280px] sm:max-w-md bg-white/15" />
                  <span className="text-[11px] sm:text-xs tracking-[0.12em] uppercase shrink-0 text-slate-400" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600 }}>
                    Registration Ends in
                  </span>
                  <div className="h-[1px] flex-1 max-w-[280px] sm:max-w-md bg-white/15" />
                </div>
                <GDGTimer timeLeft={timeLeft} />
              </motion.div>
            </div>
          </ScrollFadeSection>

          {/* ════════ THEMES & PROBLEM STATEMENTS MARQUEE ════════ */}
          <ScrollFadeSection
            className="w-full py-14 sm:py-20 overflow-hidden relative"
            id="problems"
          >
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-8">
              <div className="flex flex-col items-center text-center gap-2.5">
                <motion.h2 variants={fadeItem} style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.75rem, 5vw, 3.8rem)', color: '#f1f5f9', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
                  <Link href="/themes" className="text-inherit no-underline">Themes</Link> &amp; Problem Statements
                </motion.h2>
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, color: '#94a3b8', maxWidth: 640 }} className="mt-1">
                  <span className="md:hidden">Tap any theme card below to inspect its dedicated problem statements, technical requirements, and official dossier.</span>
                  <span className="hidden md:inline">Hover to preview each theme, and click through to inspect its dedicated problem statements, technical requirements, and official dossier.</span>
                </p>
              </div>
            </div>

            {/* Mobile UI Only: Static Vertical Theme Cards Stacked One Below Another */}
            <motion.div variants={fadeItem} className="md:hidden max-w-[1400px] mx-auto px-4 flex flex-col gap-4">
              {themes.map((theme) => (
                <Link
                  key={`mobile-${theme.id}`}
                  href={`/themes/${theme.slug}`}
                  className="w-full rounded-[1.15rem] p-5 flex flex-col items-center text-center gap-2.5 transition-colors active:scale-[0.99] backdrop-blur-md"
                  style={{
                    background: 'rgba(10, 15, 26, 0.75)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.5)',
                  }}
                >
                  <span className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-slate-400">
                    Theme 0{theme.number}
                  </span>
                  <h3
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 800,
                      lineHeight: 1.32,
                      color: '#f1f5f9',
                    }}
                    className="text-[16px]"
                  >
                    {theme.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: 13.5,
                      lineHeight: 1.55,
                      color: '#cbd5e1',
                    }}
                  >
                    {theme.description}
                  </p>
                  <span className="pt-0.5 text-[12px] font-mono font-bold text-slate-200 inline-flex items-center gap-1">
                    View Problem Statements →
                  </span>
                </Link>
              ))}
            </motion.div>

            {/* Continuous Marquee Track (Laptop / Desktop UI) */}
            <motion.div variants={fadeItem} className="hidden md:block relative w-full overflow-hidden py-4">
              <div className="absolute left-0 top-0 bottom-0 w-10 sm:w-24 md:w-48 z-10 pointer-events-none" style={{ background: 'linear-gradient(90deg, #030712, transparent)' }} />
              <div className="absolute right-0 top-0 bottom-0 w-10 sm:w-24 md:w-48 z-10 pointer-events-none" style={{ background: 'linear-gradient(270deg, #030712, transparent)' }} />

              <div className="ps-marquee-track">
                <div className="flex gap-6 pr-6 shrink-0">
                  {[...themes, ...themes, ...themes].map((theme, i) => (
                    <ThemeMarqueeCard key={`track1-${theme.id}-${i}`} theme={theme} />
                  ))}
                </div>

                <div className="flex gap-6 pr-6 shrink-0" aria-hidden="true">
                  {[...themes, ...themes, ...themes].map((theme, i) => (
                    <ThemeMarqueeCard key={`track2-${theme.id}-${i}`} theme={theme} />
                  ))}
                </div>
              </div>
            </motion.div>
          </ScrollFadeSection>

          {/* ════════ 3D ROAD TIMELINE ════════ */}
          <ScrollFadeSection
            className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative overflow-hidden"
            id="timeline"
          >
            <div className="max-w-[1400px] mx-auto flex flex-col gap-10 sm:gap-14">
              <div className="flex flex-col items-center text-center gap-2">
                <motion.h2 variants={fadeItem} style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', color: '#f1f5f9', letterSpacing: '-0.03em' }}>
                  24-Hour Hackathon Timeline
                </motion.h2>
              </div>

              {/* Desktop Isometric 3D Road */}
              <motion.div variants={fadeItem} className="hidden lg:block relative w-full" style={{ height: 640 }}>
                <svg
                  viewBox="0 0 1200 680"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full select-none"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <defs>
                    <linearGradient id="cyberRoadGrad" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="22%" stopColor="#22d3ee" />
                      <stop offset="44%" stopColor="#34d399" />
                      <stop offset="66%" stopColor="#a855f7" />
                      <stop offset="85%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#f59e0b" />
                    </linearGradient>

                    <linearGradient id="cyberRoadExtrusion" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#0284c7" />
                      <stop offset="22%" stopColor="#0891b2" />
                      <stop offset="44%" stopColor="#059669" />
                      <stop offset="66%" stopColor="#7e22ce" />
                      <stop offset="85%" stopColor="#be123c" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>

                    <filter id="roadNeonGlow" x="-10%" y="-10%" width="120%" height="120%">
                      <feGaussianBlur stdDeviation="20" result="blur" />
                    </filter>
                  </defs>

                  <path
                    d="M 40 160 C 180 90, 320 200, 480 140 C 640 80, 780 210, 960 130 C 1080 80, 1140 120, 1190 100"
                    stroke="rgba(56, 189, 248, 0.05)"
                    strokeWidth="1"
                    fill="none"
                  />
                  <path
                    d="M 80 190 C 220 110, 380 120, 520 180 C 660 240, 800 130, 950 170 C 1050 200, 1120 140, 1180 160"
                    stroke="rgba(52, 211, 153, 0.04)"
                    strokeWidth="1"
                    fill="none"
                  />

                  <path
                    d="M 50 470 C 130 470, 195 280, 295 280 C 395 280, 415 470, 515 470 C 615 470, 625 280, 725 280 C 825 280, 835 470, 935 470 C 1035 470, 1025 280, 1115 280"
                    stroke="url(#cyberRoadGrad)"
                    strokeWidth="56"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.18"
                    filter="url(#roadNeonGlow)"
                  />

                  <path
                    d="M 50 482 C 130 482, 195 292, 295 292 C 395 292, 415 482, 515 482 C 615 482, 625 292, 725 292 C 825 292, 835 482, 935 482 C 1035 482, 1025 292, 1115 292"
                    stroke="url(#cyberRoadExtrusion)"
                    strokeWidth="32"
                    strokeLinecap="round"
                    fill="none"
                  />

                  <path
                    d="M 50 470 C 130 470, 195 280, 295 280 C 395 280, 415 470, 515 470 C 615 470, 625 280, 725 280 C 825 280, 835 470, 935 470 C 1035 470, 1025 280, 1115 280"
                    stroke="url(#cyberRoadGrad)"
                    strokeWidth="30"
                    strokeLinecap="round"
                    fill="none"
                  />

                  <path
                    d="M 50 470 C 130 470, 195 280, 295 280 C 395 280, 415 470, 515 470 C 615 470, 625 280, 725 280 C 825 280, 835 470, 935 470 C 1035 470, 1025 280, 1115 280"
                    stroke="rgba(255, 255, 255, 0.28)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="8 12"
                    fill="none"
                  />

                  {timelineMilestones.map((m, idx) => {
                    const isUp = m.pinDirection === "up";
                    const pinTargetY = isUp ? m.y - 65 : m.y + 65;

                    return (
                      <g key={idx}>
                        <circle cx={m.x} cy={m.y} r="7" fill="#030712" stroke={m.color} strokeWidth="3" />
                        <circle cx={m.x} cy={m.y} r="2.5" fill="#ffffff" />

                        <line
                          x1={m.x}
                          y1={isUp ? m.y - 8 : m.y + 8}
                          x2={m.x}
                          y2={pinTargetY}
                          stroke={m.color}
                          strokeWidth="2"
                          strokeDasharray="3 3"
                          opacity="0.8"
                        />

                        <circle cx={m.x} cy={pinTargetY} r="4" fill={m.color} />

                        <foreignObject
                          x={m.x - 95}
                          y={isUp ? pinTargetY - 92 : pinTargetY + 14}
                          width="190"
                          height="88"
                        >
                          <div
                            className="w-full flex flex-col items-center justify-center text-center px-3 py-3 rounded-xl card-pop transition-all"
                            style={{
                              background: 'rgba(8, 12, 24, 0.92)',
                              border: `1px solid ${m.color}45`,
                              backdropFilter: 'blur(16px)',
                              boxShadow: `0 8px 30px rgba(0,0,0,0.7), 0 0 20px ${m.color}25`,
                            }}
                          >
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: m.color, letterSpacing: '0.06em' }}>
                              {m.time}
                            </span>

                            <span
                              className="font-bold text-slate-100 text-[12.5px] leading-tight mt-1 line-clamp-2"
                              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                            >
                              {m.title}
                            </span>
                          </div>
                        </foreignObject>
                      </g>
                    );
                  })}
                </svg>
              </motion.div>

              {/* Mobile Vertical Circuit Timeline */}
              <motion.div variants={fadeItem} className="lg:hidden relative pl-8">
                <div
                  className="absolute left-3 top-0 bottom-0 w-[3px] rounded-full"
                  style={{ background: 'linear-gradient(180deg, #38bdf8, #22d3ee, #34d399, #a855f7, #f43f5e, #f59e0b)' }}
                />

                <div className="flex flex-col gap-8">
                  {timelineMilestones.map((item, i) => (
                    <div key={i} className="relative flex flex-col gap-1.5 glass-card card-pop p-4 rounded-xl">
                      <div
                        className="absolute -left-[26px] top-5 w-[16px] h-[16px] rounded-full flex items-center justify-center"
                        style={{
                          background: '#030712',
                          border: `2px solid ${item.color}`,
                          boxShadow: `0 0 12px ${item.color}60`,
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                      </div>

                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, fontWeight: 700, color: item.color }}>
                        {item.time}
                      </span>
                      <span
                        className="font-extrabold text-base text-slate-100"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {item.title}
                      </span>
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14.5, color: '#94a3b8' }}>
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </ScrollFadeSection>

          {/* ════════ COMMITTEE & DIRECTORS ════════ */}
          <ScrollFadeSection
            className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative"
            id="committee"
          >
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 30% at 50% 20%, rgba(56,189,248,0.02) 0%, transparent 70%)' }} />
            <div className="max-w-[1400px] mx-auto flex flex-col gap-10 sm:gap-14 relative z-10">
              <div className="flex flex-col items-center text-center gap-3">
                <motion.h2 variants={fadeItem} style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#f1f5f9', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
                  Committee &amp; Directors
                </motion.h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto w-full">
                {(Array.isArray(committeeMembers) ? committeeMembers : (committeeMembers.conveners || [])).map(p => (
                  <motion.div variants={popCard} key={p.name} className="glass-card card-pop rounded-2xl overflow-hidden flex flex-col">
                    <div
                      className="w-full pt-8 pb-5 flex items-center justify-center relative border-b border-white/[0.06]"
                      style={{ background: 'radial-gradient(circle at 50% 35%, rgba(56,189,248,0.14), rgba(15,23,42,0.92) 75%)' }}
                    >
                      <div
                        className="w-36 h-36 overflow-hidden border-2 border-cyan-400/35 bg-slate-900 shrink-0"
                        style={{ borderRadius: '50%', boxShadow: '0 8px 30px rgba(0,0,0,0.5), 0 0 24px rgba(56,189,248,0.16)' }}
                      >
                        <img
                          className="w-full h-full object-cover"
                          style={{ objectPosition: ('imgPosition' in p && typeof p.imgPosition === 'string') ? p.imgPosition : '50% 15%' }}
                          src={p.img}
                          alt={p.name}
                        />
                      </div>
                      <div
                        className="absolute top-3 right-3 px-2.5 py-[3px] rounded-md"
                        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, fontWeight: 700, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', color: '#38bdf8', border: '1px solid rgba(255,255,255,0.06)' }}
                      >
                        {p.tag}
                      </div>
                    </div>
                    <div className="p-4 sm:p-5 flex flex-col gap-1.5 flex-1">
                      <h4 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: 16, color: '#f1f5f9' }}>{p.name}</h4>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, fontWeight: 600, color: '#38bdf8' }}>{p.role}</span>
                      <div className="mt-auto pt-3 flex flex-col gap-1" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: '#475569' }}>
                        <span>{p.jurisdiction}</span>
                        <span style={{ color: '#64748b' }}>{p.email}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollFadeSection>

          {/* ════════ DISTINGUISHED ALUMNUS + PRIZES ════════ */}
          <ScrollFadeSection
            className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative"
            id="guests-prizes"
          >
            <div className="max-w-[1400px] mx-auto flex flex-col gap-12 sm:gap-16">

              {/* Distinguished Alumnus */}
              <motion.div
                variants={fadeItem}
                className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 pb-12 border-b border-white/10"
              >
                <div className="w-full lg:w-1/3 aspect-square max-w-[260px] rounded-2xl overflow-hidden shrink-0 border border-white/10" style={{ background: '#0f172a' }}>
                  <img
                    className="w-full h-full object-cover"
                    src={chiefGuest.img}
                    alt={chiefGuest.name}
                  />
                </div>
                <div className="flex flex-col gap-3 flex-1 text-center lg:text-left">
                  <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#f1f5f9', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
                    {chiefGuest.subtitle}
                  </h2>
                  <p className="text-xl sm:text-2xl font-bold text-slate-200" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    {chiefGuest.name}
                  </p>
                  <p className="text-sm sm:text-base text-slate-400 font-medium" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {chiefGuest.role}
                  </p>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {chiefGuest.bio}
                  </p>
                  <p className="text-sm text-slate-400 pt-1" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {chiefGuest.highlights.map(b => b.text).join(' · ')}
                  </p>
                </div>
              </motion.div>

              {/* Cash Prizes */}
              <div id="prizes" className="flex flex-col gap-8 scroll-mt-28">
                <div className="flex flex-col items-center text-center gap-2">
                  <motion.h3 variants={fadeItem} style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#f1f5f9', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
                    {prizes.totalPool}
                  </motion.h3>
                  {prizes.disbursementNote && (
                    <motion.p
                      variants={fadeItem}
                      className="text-xs sm:text-sm uppercase tracking-[0.2em] font-semibold text-cyan-400/90"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {prizes.disbursementNote}
                    </motion.p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {prizes.tiers.map(tier => {
                    const isFirst = tier.rank.toUpperCase().includes('1ST');
                    const isSecond = tier.rank.toUpperCase().includes('2ND');
                    const medalStyle = isFirst
                      ? {
                          background: 'linear-gradient(135deg, rgba(250, 204, 21, 0.24) 0%, rgba(202, 138, 4, 0.12) 50%, rgba(15, 23, 42, 0.88) 100%)',
                          borderColor: 'rgba(250, 204, 21, 0.38)',
                          boxShadow: '0 0 55px rgba(250, 204, 21, 0.14), 0 8px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(254, 240, 138, 0.22)',
                          labelColor: '#fde047',
                        }
                      : isSecond
                        ? {
                            background: 'linear-gradient(135deg, rgba(226, 232, 240, 0.22) 0%, rgba(148, 163, 184, 0.11) 50%, rgba(15, 23, 42, 0.88) 100%)',
                            borderColor: 'rgba(203, 213, 225, 0.34)',
                            boxShadow: '0 0 45px rgba(203, 213, 225, 0.10), 0 8px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(241, 245, 249, 0.2)',
                            labelColor: '#e2e8f0',
                          }
                        : {
                            background: 'linear-gradient(135deg, rgba(205, 127, 50, 0.26) 0%, rgba(154, 52, 18, 0.13) 50%, rgba(15, 23, 42, 0.88) 100%)',
                            borderColor: 'rgba(217, 119, 6, 0.36)',
                            boxShadow: '0 0 45px rgba(205, 127, 50, 0.12), 0 8px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(253, 186, 116, 0.18)',
                            labelColor: '#fdba74',
                          };

                    return (
                      <motion.div
                        key={tier.rank}
                        variants={popCard}
                        className={`glass-card card-pop rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-4 relative overflow-hidden ${tier.order}`}
                        style={{
                          background: medalStyle.background,
                          borderColor: medalStyle.borderColor,
                          boxShadow: medalStyle.boxShadow,
                        }}
                      >
                        <div className="relative z-10 flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 700, color: medalStyle.labelColor }}>{tier.rank}</span>
                          </div>
                          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: isFirst ? 900 : 800, fontSize: isFirst ? 44 : 36, color: '#f1f5f9', letterSpacing: '-0.04em' }}>
                            {tier.amount}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Certificate & Resume Enhancement Note */}
                <p
                  className="text-center text-sm sm:text-base text-slate-300 pt-2 leading-relaxed"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {prizes.certificate.title} <span className="text-white font-semibold">{prizes.certificate.organization}</span>.
                </p>
              </div>
            </div>
          </ScrollFadeSection>

          {/* ════════ FREQUENTLY ASKED QUESTIONS ════════ */}
          <ScrollFadeSection
            className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative"
            id="faq"
          >
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 30% at 50% 20%, rgba(56,189,248,0.025) 0%, transparent 70%)' }} />
            <div className="max-w-[1400px] mx-auto flex flex-col gap-10 sm:gap-12 relative z-10">
              <div className="flex flex-col items-start gap-2">
                <motion.h2
                  variants={fadeItem}
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontWeight: 900,
                    fontSize: 'clamp(1.65rem, 4vw, 3.2rem)',
                    color: '#f1f5f9',
                    letterSpacing: '-0.03em',
                    lineHeight: 1.15,
                  }}
                >
                  Frequently Asked Questions
                </motion.h2>
              </div>

              <div className="divide-y divide-white/10 border-y border-white/10 w-full">
                {faqs.map((faq) => {
                  const isOpen = openFaq === faq.id;
                  return (
                    <div
                      key={faq.id}
                      onMouseEnter={() => setOpenFaq(faq.id)}
                      onMouseLeave={() => setOpenFaq(null)}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                        className="w-full py-5 sm:py-6 flex items-center justify-between text-left cursor-pointer gap-4"
                        aria-expanded={isOpen}
                      >
                        <span
                          style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontWeight: 600,
                            fontSize: 'clamp(1rem, 1.3vw, 1.15rem)',
                            color: isOpen ? '#f8fafc' : '#e2e8f0',
                          }}
                        >
                          {faq.question}
                        </span>
                        <span className="text-xs shrink-0 text-slate-400 select-none">
                          {isOpen ? '▲' : '▼'}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="pb-5 sm:pb-6">
                              <p
                                style={{
                                  fontFamily: "'Inter', sans-serif",
                                  fontSize: 'clamp(0.92rem, 1.1vw, 1.02rem)',
                                  color: '#94a3b8',
                                  lineHeight: 1.7,
                                }}
                              >
                                {faq.answer}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollFadeSection>

        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Solve-a-thon Logo"
                className="w-7 h-7 object-contain"
              />
              <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 600, fontSize: 15, color: '#64748b' }}>
                Solve-a-thon 2027 · VIT Chennai
              </span>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex flex-col gap-1">
              <p style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14.5, color: '#94a3b8' }}>
                Organized by Solve-a-thon Technical Committee &amp; Student Guild
              </p>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: '#475569' }}>
                Direct Enquiries: 7351066433/9437155144
              </p>
            </div>
            <div className="flex flex-col items-start md:items-end gap-1">
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: '#334155' }}>
                © 2027 SOLVE-A-THON. ALL RIGHTS RESERVED.
              </p>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: '#475569' }}>
                Website developed by Suyash Srivastava and Atman Dash
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* ════════ PROBLEM STATEMENT DETAIL MODAL ════════ */}
      {activeModalPS && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md transition-all duration-200"
          onClick={() => setActiveModalPS(null)}
        >
          <div
            className="relative w-full max-w-[680px] max-h-[85vh] h-auto sm:h-[500px] glass-card rounded-3xl p-4 sm:p-8 flex flex-col justify-between border border-cyan-500/35 shadow-[0_0_60px_rgba(56,189,248,0.2)] bg-[#0a0f1d]/95 backdrop-blur-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{ boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 45px rgba(56, 189, 248, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.12)' }}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-28 bg-cyan-500/10 blur-3xl pointer-events-none" />

            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 sm:pb-4 border-b border-white/10 relative z-10 shrink-0">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 max-w-full">
                <span className="material-symbols-outlined text-cyan-400 text-base sm:text-lg shrink-0">{activeModalPS.icon}</span>
                <span className="text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.15em] break-words" style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase' }}>
                  {activeModalPS.track}
                </span>
              </div>

              <a
                href={getPosterUrl(activeModalPS.id)}
                download={`Solve-A-Thon-2027-${activeModalPS.id}-Poster.${getPosterUrl(activeModalPS.id).split('.').pop()}`}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-[11px] sm:text-xs font-bold transition-all shadow-md shadow-cyan-500/20 group cursor-pointer"
                title="Download Infographic Poster"
              >
                <span className="material-symbols-outlined text-sm group-hover:translate-y-0.5 transition-transform">
                  download
                </span>
                <span>Download Poster</span>
              </a>
            </div>

            <div className="pt-5 pb-3 relative z-10 shrink-0">
              <h3
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 800,
                  fontSize: 'clamp(1.35rem, 2.5vw, 1.85rem)',
                  lineHeight: 1.25,
                  color: '#f8fafc',
                  letterSpacing: '-0.02em'
                }}
              >
                {activeModalPS.title}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 relative z-10 custom-scrollbar">
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 15,
                  lineHeight: 1.75,
                  color: '#cbd5e1'
                }}
              >
                {activeModalPS.detailedDescription || activeModalPS.description}
              </p>
            </div>

            <div className="pt-4 mt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 relative z-10 shrink-0">
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#64748b', letterSpacing: '0.1em' }}>
                SOLVE-A-THON · VIT CHENNAI
              </span>
              <button
                type="button"
                onClick={() => setActiveModalPS(null)}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:border-cyan-400/50 transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
