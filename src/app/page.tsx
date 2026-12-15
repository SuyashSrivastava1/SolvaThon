"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
import eventConfig from '@/data/eventConfig.json';
import faqs from '@/data/faqs.json';
import { getPosterUrl } from '@/lib/posters';






/* ═══════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════ */

/** Live countdown to Target Date */
function useCountdown(target: Date) {
  const calc = useCallback(() => {
    const diff = target.getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
    };
  }, [target]);

  const [t, setT] = useState(calc);
  useEffect(() => {
    setT(calc());
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
  }, [calc]);
  return t;
}

/** Smooth animated number counter */
function useAnimatedNumber(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  const rafRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(0);

  useEffect(() => {
    if (target === 0) return;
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
   ANIMATION VARIANTS (CASCADE IN, FADE OUT ALL AT ONCE)
   ═══════════════════════════════════════════ */
const staggerContainer: Variants = {
  hidden: {
    opacity: 0,
    transition: {
      duration: 0.35,
      ease: "easeInOut",
      staggerChildren: 0, // When leaving viewport: fade out all at once!
    },
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.4,
      staggerChildren: 0.1, // When entering viewport: fade in element by element!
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
   - Fades in smoothly as it enters from bottom
   - Stays 100% visible when scrolled past the top (never fades out above!)
   - Fades out below only when scrolling back up above it
   - Prevents re-triggering fade-in on the top sections when scrolling back up
   ═══════════════════════════════════════════ */
function ScrollFadeSection({
  as: Component = 'section',
  children,
  className,
  id,
  style,
  thresholdPx = 50,
  variants = staggerContainer,
}: {
  as?: 'section' | 'div';
  children: React.ReactNode;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  thresholdPx?: number;
  variants?: Variants;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const check = () => {
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      // Stays visible if on screen or scrolled past above (rect.top <= 0).
      // Only hidden if completely below the bottom edge (rect.top >= windowHeight - thresholdPx).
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
  }, [thresholdPx]);

  const MotionComponent = Component === 'div' ? motion.div : motion.section;

  return (
    <MotionComponent
      ref={ref as any}
      variants={variants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={className}
      id={id}
      style={style}
    >
      {children}
    </MotionComponent>
  );
}

/* ═══════════════════════════════════════════
   GDG-STYLE LAYERED OUTLINE TIMER COMPONENT
   ═══════════════════════════════════════════ */
function GDGTimer({ timeLeft }: { timeLeft: { days: number; hours: number; minutes: number; seconds: number } }) {
  const d = String(timeLeft.days).padStart(2, '0');
  const h = String(timeLeft.hours).padStart(2, '0');
  const m = String(timeLeft.minutes).padStart(2, '0');
  const s = String(timeLeft.seconds).padStart(2, '0');

  const timeDisplay = `${d}d : ${h}h : ${m}m : ${s}s`;

  return (
    <div className="w-full flex flex-col items-center justify-center select-none py-2" suppressHydrationWarning>
      <div
        className="gdg-timer-stack w-full flex justify-center text-center tracking-tight"
        style={{
          fontSize: 'clamp(1.85rem, 6.8vw, 7.5rem)',
        }}
        suppressHydrationWarning
      >
        {/* Top 2nd layered outline */}
        <div className="gdg-timer-layer-top2" suppressHydrationWarning>{timeDisplay}</div>
        {/* Top 1st layered outline */}
        <div className="gdg-timer-layer-top1" suppressHydrationWarning>{timeDisplay}</div>
        {/* Center Glowing Main Outline */}
        <div className="gdg-timer-layer-center" suppressHydrationWarning>{timeDisplay}</div>
        {/* Bottom 1st layered outline */}
        <div className="gdg-timer-layer-bot1" suppressHydrationWarning>{timeDisplay}</div>
        {/* Bottom 2nd layered outline */}
        <div className="gdg-timer-layer-bot2" suppressHydrationWarning>{timeDisplay}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════ */
const DEFAULT_TARGET_DATE_ISO = eventConfig.targetDate;

export default function Home() {
  const { user, isAdmin } = useAuth();
  const [targetDate, setTargetDate] = useState<Date>(() => new Date(DEFAULT_TARGET_DATE_ISO));
  const [timerReady, setTimerReady] = useState(false);
  const timeLeft = useCountdown(targetDate);

  const [rawCount, setRawCount] = useState(100);
  const participantCount = useAnimatedNumber(rawCount);

  const [scrolled, setScrolled] = useState(false);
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

  // Sync live hackathon timer from system config — only show timer after server confirms the date
  useEffect(() => {
    getSystemSettings().then((res) => {
      if (res?.targetDate) {
        try {
          localStorage.setItem('solvathon_target_date', res.targetDate);
        } catch {}
        setTargetDate(new Date(res.targetDate));
      }
      setTimerReady(true);
    }).catch(() => {
      // On error, fall back to cached or default date
      if (typeof window !== 'undefined') {
        try {
          const cached = localStorage.getItem('solvathon_target_date');
          if (cached) {
            const d = new Date(cached);
            if (!isNaN(d.getTime())) setTargetDate(d);
          }
        } catch {}
      }
      setTimerReady(true);
    });
  }, []);

  // Live participant count (minimum 100 displayed)
  useEffect(() => {
    const fetch_ = async () => {
      const c = await getParticipantCount();
      setRawCount(c < 100 ? 100 : c);
    };
    fetch_();
    const id = setInterval(fetch_, 30000);
    return () => clearInterval(id);
  }, []);

  // Navbar scroll background trigger to prevent hero text overlapping
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Support direct section deep-linking via query parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reason') === 'session_expired') {
      setSessionExpiredNotice(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
    const sec = params.get('section');
    if (sec) {
      setTimeout(() => {
        document.getElementById(sec)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }, 50);
    }
  }, []);

  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Session Expired Banner Notification */}
      {sessionExpiredNotice && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%] bg-[#030712]/95 border border-amber-500/40 text-amber-200 backdrop-blur-2xl px-4 py-3.5 rounded-2xl shadow-[0_10px_35px_rgba(245,158,11,0.2)] flex items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <span className="material-symbols-outlined text-lg">schedule</span>
            </div>
            <div>
              <p className="text-xs font-bold text-white">Session Expired</p>
              <p className="text-[11px] text-amber-200/80 font-mono">You have been safely returned to the home screen. Sign in anytime when ready.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSessionExpiredNotice(false)}
            className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title="Dismiss"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      )}

      {/* ── HIGH-DENSITY SOLID/GLASS NAV (PREVENTS OVERLAPPING CLASH) ── */}
      <header className="fixed top-0 w-full z-50 transition-all duration-300">
        <div
          className={`mx-3 sm:mx-6 mt-3 rounded-2xl transition-all duration-300 ${
            scrolled
              ? 'bg-[#030712]/95 backdrop-blur-2xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.05)]'
              : 'bg-[#030712]/70 backdrop-blur-xl border border-white/[0.08]'
          }`}
        >
          <div className="h-16 max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <img
                src="/logo.png"
                alt="Solve-a-thon Logo"
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain transition-transform group-hover:scale-105 drop-shadow-[0_0_12px_rgba(255,100,80,0.3)]"
              />
              <div className="hidden sm:flex flex-col leading-none">
                <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 14, color: '#e2e8f0', letterSpacing: '-0.02em' }}>
                  Solve-a-thon
                </span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 500, fontSize: 10, color: '#64748b', letterSpacing: '0.05em' }}>
                  2026-27
                </span>
              </div>
            </Link>

            <nav className="hidden xl:flex items-center gap-6">
              {[
                { l: 'Problem Statements', id: 'problems' },
                { l: 'Timeline', id: 'timeline' },
                { l: 'Committee', id: 'committee' },
                { l: 'Prizes', id: 'guests-prizes' },
                { l: 'FAQ', id: 'faq' },
              ].map(n => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  onClick={e => scrollTo(e, n.id)}
                  style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 500, color: '#94a3b8', transition: 'color 0.2s', cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#f1f5f9')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
                >
                  {n.l}
                </a>
              ))}
              <Link href="/hostel-team" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 500, color: '#94a3b8' }} className="hover:!text-slate-100 transition-colors">
                Hostel Team
              </Link>
              <Link href="/rules" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 500, color: '#94a3b8' }} className="hover:!text-slate-100 transition-colors">
                Rules
              </Link>
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href={isAdmin ? "/admin" : user ? "/profile" : "/register"}
                className="inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-xl font-semibold text-[13px] transition-all hover:scale-[1.03] active:scale-[0.98]"
                style={{
                  background: isAdmin
                    ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)'
                    : 'linear-gradient(135deg, #38bdf8 0%, #22d3ee 100%)',
                  color: isAdmin ? '#ffffff' : '#030712',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  boxShadow: isAdmin ? '0 0 24px rgba(168,85,247,0.35)' : '0 0 24px rgba(56,189,248,0.3)',
                }}
              >
                {isAdmin ? "Admin Portal" : user ? "Dashboard" : "Register / Login"}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="w-full pt-16 sm:pt-20 bg-[#030712] overflow-x-clip">
        <div className="flex flex-col w-full">

          {/* ════════ HERO SECTION (FITS FULLY ON LAPTOP SCREEN, GDG FULL-WIDTH BOTTOM TIMER) ════════ */}
          <ScrollFadeSection 
            id="hero" 
            className="relative w-full min-h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-4.5rem)] flex flex-col justify-between pt-2 sm:pt-4 pb-3 sm:pb-4 overflow-hidden"
          >
            {/* Ambient lighting orbs */}
            <div className="absolute top-[-100px] left-[20%] w-[550px] h-[350px] rounded-full bg-cyan-500/[0.08] blur-[160px] pointer-events-none ambient-orb" />
            <div className="absolute top-[35%] right-[-5%] w-[450px] h-[450px] rounded-full bg-indigo-500/[0.05] blur-[140px] pointer-events-none ambient-orb-delay" />
            <div className="absolute bottom-[-50px] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-500/[0.04] blur-[120px] pointer-events-none ambient-orb" />

            <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col justify-between h-full flex-1">
              {/* Top Row: Left Side (Text & CTAs) and Right Side (Large Stat Cards) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2 sm:pt-4 my-auto">
                {/* Left Side: Big Bold Text & CTAs shifted upwards */}
                <div className="lg:col-span-7 flex flex-col items-start text-left gap-3.5 sm:gap-4">
                  {/* Pill badge */}
                  <motion.div variants={fadeItem} className="inline-flex items-center px-3.5 py-1 rounded-full glass-card" style={{ boxShadow: 'none' }}>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: '#67e8f9', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                      VIT Chennai · Hostellite Hackathon
                    </span>
                  </motion.div>

                  {/* Massive Title */}
                  <motion.div variants={fadeItem} className="flex flex-col">
                    <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 0.95, fontSize: 'clamp(3.2rem, 5.8vw, 6.4rem)' }} className="flex flex-col">
                      <span className="text-white">SOLVE</span>
                      <div className="flex items-center gap-3">
                        <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 bg-clip-text" style={{ WebkitTextFillColor: 'transparent' }}>-A-</span>
                        <span className="text-white">THON</span>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700, color: '#64748b', letterSpacing: '0.15em', marginLeft: 8 }} className="self-center">
                          2026-27
                        </span>
                      </div>
                    </h1>
                  </motion.div>

                  {/* Subtitle (24 hours!) */}
                  <motion.p variants={fadeItem} className="max-w-xl" style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, lineHeight: 1.6, color: '#94a3b8' }}>
                    VIT Chennai&apos;s premier hackathon exclusively for hostellites. 24 hours of nocturnal engineering, distributed systems, and real campus challenges.
                  </motion.p>

                  {/* CTAs */}
                  <motion.div variants={fadeItem} className="flex flex-wrap items-center gap-3.5 pt-1">
                    <Link
                      href={isAdmin ? "/admin" : user ? "/profile" : "/register"}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold transition-all hover:scale-[1.03] active:scale-[0.98] text-sm sm:text-base"
                      style={{
                        background: isAdmin
                          ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)'
                          : 'linear-gradient(135deg, #38bdf8 0%, #22d3ee 100%)',
                        color: isAdmin ? '#ffffff' : '#030712',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        boxShadow: isAdmin ? '0 0 30px rgba(168,85,247,0.4)' : '0 0 30px rgba(56,189,248,0.35)',
                      }}
                    >
                      {isAdmin ? (
                        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <polyline points="16 11 18 13 22 9" />
                        </svg>
                      )}
                      {isAdmin ? "Open Admin Portal" : user ? "Go to Dashboard" : "Register Now"}
                    </Link>
                    <a
                      href="#problems"
                      onClick={(e: any) => { e.preventDefault(); document.getElementById('problems')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl glass-card font-semibold transition-all hover:scale-[1.02] text-sm sm:text-base text-slate-200"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: 'none' }}
                    >
                      <svg className="w-4 h-4 shrink-0 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="4 17 10 11 4 5" />
                        <line x1="12" y1="19" x2="20" y2="19" />
                      </svg>
                      View Challenges
                    </a>
                  </motion.div>
                </div>

                {/* Right Side: Bigger, More Prominent Stat Cards */}
                <div className="lg:col-span-5 grid grid-cols-2 gap-4 w-full max-w-[480px] mx-auto lg:ml-auto lg:mr-0">
                  {[
                    { icon: 'groups', val: `${Math.max(100, participantCount)}+`, label: 'Registered' },
                    { icon: 'timer', val: '24h', label: 'Hackathon' },
                    { icon: 'apartment', val: 'VIT', label: 'Chennai' },
                    { icon: 'payments', val: '₹1L+', label: 'Prizes' },
                  ].map((s) => (
                    <motion.div
                      variants={popCard}
                      key={s.label}
                      className="glass-card card-pop rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center gap-2 bg-[#090e1a]/85 group"
                      style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 32px rgba(0,0,0,0.5)' }}
                    >
                      <span className="material-symbols-outlined transition-transform group-hover:scale-110" style={{ fontSize: 32, color: '#38bdf8' }}>{s.icon}</span>
                      <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 32, color: '#f1f5f9', letterSpacing: '-0.03em', lineHeight: 1 }}>{s.val}</span>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.14em', textTransform: 'uppercase' }}>{s.label}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Bottom Row: Full-Width GDG Live Timer Display */}
              <motion.div 
                variants={fadeItem}
                className="w-full pt-2 sm:pt-3 pb-8 sm:pb-12 mt-auto"
                style={{ opacity: timerReady ? 1 : 0, transition: 'opacity 0.4s ease-in-out' }}
              >
                {/* Centered 'Registration Ends in' header with glowing cyan lines beside it */}
                <div className="w-full flex items-center justify-center gap-3 sm:gap-5 pb-2 px-2">
                  <div className="h-[1px] flex-1 max-w-[280px] sm:max-w-md bg-gradient-to-r from-transparent via-cyan-400/50 to-cyan-400 shadow-[0_0_10px_rgba(56,189,248,0.5)]" />
                  <div className="flex items-center shrink-0 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/30 backdrop-blur-md shadow-[0_0_15px_rgba(56,189,248,0.15)]">
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: '#38bdf8', letterSpacing: '0.16em', textTransform: 'uppercase' }}>
                      Registration Ends in
                    </span>
                  </div>
                  <div className="h-[1px] flex-1 max-w-[280px] sm:max-w-md bg-gradient-to-l from-transparent via-cyan-400/50 to-cyan-400 shadow-[0_0_10px_rgba(56,189,248,0.5)]" />
                </div>
                <GDGTimer timeLeft={timeLeft} />
              </motion.div>
            </div>
          </ScrollFadeSection>

          {/* ════════ THEMES & PROBLEM STATEMENTS MARQUEE (SEAMLESS INFINITE ROLLER) ════════ */}
          <ScrollFadeSection 
            className="w-full py-14 sm:py-20 overflow-hidden relative" 
            id="problems"
          >
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-8">
              <div className="flex flex-col items-center text-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <span>5 OFFICIAL TRACKS</span>
                </div>
                <motion.h2 variants={fadeItem} style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', color: '#f1f5f9', letterSpacing: '-0.03em' }}>
                  <Link href="/themes" className="text-inherit no-underline">Themes</Link> &amp; Problem Statements
                </motion.h2>
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: '#94a3b8', maxWidth: 640 }} className="mt-1">
                  Hover to preview each theme, and click through to inspect its dedicated problem statements, technical requirements, and official dossier.
                </p>
              </div>
            </div>

            {/* Continuous Marquee Track (Smooth Continuous Infinite Roller, Right to Left) */}
            <motion.div variants={fadeItem} className="relative w-full overflow-hidden py-4">
              {/* Fade gradients at edges */}
              <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-48 z-10 pointer-events-none" style={{ background: 'linear-gradient(90deg, #030712, transparent)' }} />
              <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-48 z-10 pointer-events-none" style={{ background: 'linear-gradient(270deg, #030712, transparent)' }} />

              <div className="ps-marquee-track">
                {/* Track Group 1 */}
                <div className="flex gap-6 pr-6 shrink-0">
                  {[...themes, ...themes, ...themes].map((theme, i) => (
                    <Link 
                      key={`track1-${theme.id}-${i}`} 
                      href={`/themes/${theme.slug}`}
                      className="ps-banner group cursor-pointer block"
                    >
                      {/* Front state: Themed Large Icon + Title (Clean, Greyed-out square banner) */}
                      <div className="ps-front">
                        <div
                          className="w-20 h-20 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 mb-3"
                          style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                          }}
                        >
                          <span className="material-symbols-outlined text-5xl text-slate-400 group-hover:text-cyan-300 transition-colors">
                            {theme.icon}
                          </span>
                        </div>
                        <h3
                          style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontWeight: 800,
                            fontSize: 16,
                            lineHeight: 1.35,
                            color: '#e2e8f0',
                          }}
                          className="px-2 line-clamp-3 text-center"
                        >
                          {theme.title}
                        </h3>
                      </div>

                      {/* Hover state: Clean Centered Title + Short Description */}
                      <div className="ps-desc-container">
                        <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 15, lineHeight: 1.35, color: '#f8fafc', marginBottom: '0.45rem' }}>
                          {theme.shortTitle}
                        </h3>
                        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12.5, lineHeight: 1.55, color: '#94a3b8', marginBottom: '0.75rem' }}>
                          {theme.description}
                        </p>
                        <span className="text-[11px] font-mono font-bold text-cyan-400 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          View Problem Statements →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Track Group 2 (Identical Clone for 100% Seamless Continuous Roller Loop) */}
                <div className="flex gap-6 pr-6 shrink-0" aria-hidden="true">
                  {[...themes, ...themes, ...themes].map((theme, i) => (
                    <Link 
                      key={`track2-${theme.id}-${i}`} 
                      href={`/themes/${theme.slug}`}
                      className="ps-banner group cursor-pointer block"
                    >
                      {/* Front state: Themed Large Icon + Title (Clean, Greyed-out square banner) */}
                      <div className="ps-front">
                        <div
                          className="w-20 h-20 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 mb-3"
                          style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                          }}
                        >
                          <span className="material-symbols-outlined text-5xl text-slate-400 group-hover:text-cyan-300 transition-colors">
                            {theme.icon}
                          </span>
                        </div>
                        <h3
                          style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontWeight: 800,
                            fontSize: 16,
                            lineHeight: 1.35,
                            color: '#e2e8f0',
                          }}
                          className="px-2 line-clamp-3 text-center"
                        >
                          {theme.title}
                        </h3>
                      </div>

                      {/* Hover state: Clean Centered Title + Short Description */}
                      <div className="ps-desc-container">
                        <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 15, lineHeight: 1.35, color: '#f8fafc', marginBottom: '0.45rem' }}>
                          {theme.shortTitle}
                        </h3>
                        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12.5, lineHeight: 1.55, color: '#94a3b8', marginBottom: '0.75rem' }}>
                          {theme.description}
                        </p>
                        <span className="text-[11px] font-mono font-bold text-cyan-400 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          View Problem Statements →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </ScrollFadeSection>

          {/* ════════ 3D ROAD TIMELINE (GDG DEVFEST STYLE) ════════ */}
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

              {/* ── Desktop Isometric 3D Road (Scales via SVG viewBox) ── */}
              <motion.div variants={fadeItem} className="hidden lg:block relative w-full" style={{ height: 640 }}>
                <svg
                  viewBox="0 0 1200 680"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full select-none"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <defs>
                    {/* Road Gradient — Cyan → Emerald → Violet → Pink → Amber */}
                    <linearGradient id="cyberRoadGrad" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="22%" stopColor="#22d3ee" />
                      <stop offset="44%" stopColor="#34d399" />
                      <stop offset="66%" stopColor="#a855f7" />
                      <stop offset="85%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#f59e0b" />
                    </linearGradient>

                    {/* Dark 3D Extrusion Side-Bevel */}
                    <linearGradient id="cyberRoadExtrusion" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#0284c7" />
                      <stop offset="22%" stopColor="#0891b2" />
                      <stop offset="44%" stopColor="#059669" />
                      <stop offset="66%" stopColor="#7e22ce" />
                      <stop offset="85%" stopColor="#be123c" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>

                    {/* Faint Road Ambient Glow */}
                    <filter id="roadNeonGlow" x="-10%" y="-10%" width="120%" height="120%">
                      <feGaussianBlur stdDeviation="20" result="blur" />
                    </filter>
                  </defs>

                  {/* 1. Topographic Elevation Background Lines */}
                  <path
                    d="M 50 380 C 150 210, 280 230, 360 290 C 440 350, 600 250, 720 310 C 840 370, 1000 190, 1150 280"
                    stroke="rgba(56, 189, 248, 0.05)"
                    strokeWidth="1"
                    fill="none"
                  />
                  <path
                    d="M 20 480 C 200 330, 340 370, 480 430 C 620 490, 780 370, 920 440 C 1020 490, 1100 380, 1180 410"
                    stroke="rgba(168, 85, 247, 0.04)"
                    strokeWidth="1"
                    fill="none"
                  />
                  <path
                    d="M 80 190 C 220 110, 380 120, 520 180 C 660 240, 800 130, 950 170 C 1050 200, 1120 140, 1180 160"
                    stroke="rgba(52, 211, 153, 0.04)"
                    strokeWidth="1"
                    fill="none"
                  />

                  {/* 2. Soft Ambient Blur Aura Behind Road */}
                  <path
                    d="M 50 470 C 130 470, 195 280, 295 280 C 395 280, 415 470, 515 470 C 615 470, 625 280, 725 280 C 825 280, 835 470, 935 470 C 1035 470, 1025 280, 1115 280"
                    stroke="url(#cyberRoadGrad)"
                    strokeWidth="56"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.18"
                    filter="url(#roadNeonGlow)"
                  />

                  {/* 3. 3D Isometric Extrusion (Bottom Bevel) */}
                  <path
                    d="M 50 482 C 130 482, 195 292, 295 292 C 395 292, 415 482, 515 482 C 615 482, 625 292, 725 292 C 825 292, 835 482, 935 482 C 1035 482, 1025 292, 1115 292"
                    stroke="url(#cyberRoadExtrusion)"
                    strokeWidth="32"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {/* 4. Main 3D Road Ribbon (Top Surface) */}
                  <path
                    d="M 50 470 C 130 470, 195 280, 295 280 C 395 280, 415 470, 515 470 C 615 470, 625 280, 725 280 C 825 280, 835 470, 935 470 C 1035 470, 1025 280, 1115 280"
                    stroke="url(#cyberRoadGrad)"
                    strokeWidth="30"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {/* 5. Center Road Dashed Guideline */}
                  <path
                    d="M 50 470 C 130 470, 195 280, 295 280 C 395 280, 415 470, 515 470 C 615 470, 625 280, 725 280 C 825 280, 835 470, 935 470 C 1035 470, 1025 280, 1115 280"
                    stroke="rgba(255, 255, 255, 0.28)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="8 12"
                    fill="none"
                  />

                  {/* 6. Milestone Nodes & Pinposts */}
                  {timelineMilestones.map((m, idx) => {
                    const isUp = m.pinDirection === "up";
                    const pinTargetY = isUp ? m.y - 65 : m.y + 65;

                    return (
                      <g key={idx}>
                        {/* Anchor Dot on the Road */}
                        <circle cx={m.x} cy={m.y} r="7" fill="#030712" stroke={m.color} strokeWidth="3" />
                        <circle cx={m.x} cy={m.y} r="2.5" fill="#ffffff" />

                        {/* Vertical White/Color Pin Line */}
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

                        {/* Top/Bottom Terminal Node Circle */}
                        <circle cx={m.x} cy={pinTargetY} r="4" fill={m.color} />

                        {/* Milestone Card (Embedded via foreignObject for pixel-perfect responsiveness) */}
                        <foreignObject
                          x={m.x - 95}
                          y={isUp ? pinTargetY - 118 : pinTargetY + 14}
                          width="190"
                          height="115"
                        >
                          <div
                            className="w-full flex flex-col items-center text-center p-2.5 rounded-xl card-pop transition-all"
                            style={{
                              background: 'rgba(8, 12, 24, 0.92)',
                              border: `1px solid ${m.color}45`,
                              backdropFilter: 'blur(16px)',
                              boxShadow: `0 8px 30px rgba(0,0,0,0.7), 0 0 20px ${m.color}25`,
                            }}
                          >
                            {/* Icon Badge */}
                            <div
                              className="w-7 h-7 rounded-lg flex items-center justify-center mb-1 shrink-0"
                              style={{ background: `${m.color}25`, border: `1px solid ${m.color}60` }}
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: 16, color: m.color }}>
                                {m.icon}
                              </span>
                            </div>

                            {/* Date Badge */}
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9.5, fontWeight: 700, color: m.color, letterSpacing: '0.06em' }}>
                              {m.time}
                            </span>

                            {/* Milestone Title */}
                            <span
                              className="font-bold text-slate-100 text-[12px] leading-tight mt-0.5 line-clamp-2"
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

              {/* ── Mobile Vertical Circuit Timeline (Clean, readable fallback) ── */}
              <motion.div variants={fadeItem} className="lg:hidden relative pl-8">
                {/* Vertical gradient circuit line */}
                <div
                  className="absolute left-3 top-0 bottom-0 w-[3px] rounded-full"
                  style={{ background: 'linear-gradient(180deg, #38bdf8, #22d3ee, #34d399, #a855f7, #f43f5e, #f59e0b)' }}
                />

                <div className="flex flex-col gap-8">
                  {timelineMilestones.map((item, i) => (
                    <div key={i} className="relative flex flex-col gap-1.5 glass-card card-pop p-4 rounded-xl">
                      {/* Node circle on the line */}
                      <div
                        className="absolute -left-[30px] top-4 w-[24px] h-[24px] rounded-full flex items-center justify-center"
                        style={{
                          background: '#030712',
                          border: `2px solid ${item.color}`,
                          boxShadow: `0 0 12px ${item.color}60`,
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 13, color: item.color }}>
                          {item.icon}
                        </span>
                      </div>

                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: item.color }}>
                        {item.time}
                      </span>
                      <span
                        className="font-extrabold text-base text-slate-100"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {item.title}
                      </span>
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#94a3b8' }}>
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
                <motion.span variants={fadeItem} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: '#38bdf8', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                  Governance
                </motion.span>
                <motion.h2 variants={fadeItem} style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#f1f5f9', letterSpacing: '-0.03em' }}>
                  Committee & Directors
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
                          style={{ objectPosition: '50% 15%' }}
                          src={p.img}
                          alt={p.name}
                        />
                      </div>
                      <div
                        className="absolute top-3 right-3 px-2 py-[3px] rounded-md"
                        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 700, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', color: '#38bdf8', border: '1px solid rgba(255,255,255,0.06)' }}
                      >
                        {p.tag}
                      </div>
                    </div>
                    <div className="p-4 sm:p-5 flex flex-col gap-1.5 flex-1">
                      <h4 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: 15, color: '#f1f5f9' }}>{p.name}</h4>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, color: '#38bdf8' }}>{p.role}</span>
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#94a3b8', lineHeight: 1.6, flex: 1 }}>{p.desc}</p>
                      <div className="mt-auto pt-3 flex flex-col gap-1" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#475569' }}>
                        <span>{p.jurisdiction}</span>
                        <span style={{ color: '#64748b' }}>{p.email}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollFadeSection>

          {/* ════════ CHIEF GUEST + PRIZES ════════ */}
          <ScrollFadeSection
            className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative"
            id="guests-prizes"
          >
            <div className="max-w-[1400px] mx-auto flex flex-col gap-12 sm:gap-16">

              {/* Distinguished Chief Guest */}
              <motion.div
                variants={popCard}
                className="glass-card card-pop rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row items-center gap-8 lg:gap-12"
                style={{ boxShadow: '0 0 60px rgba(56,189,248,0.06), 0 8px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)' }}
              >
                <div className="w-full lg:w-1/3 aspect-square max-w-[280px] rounded-2xl overflow-hidden relative shadow-2xl shrink-0" style={{ background: '#0f172a' }}>
                  <img
                    className="w-full h-full object-cover"
                    src={chiefGuest.img}
                    alt={chiefGuest.name}
                  />
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg glass" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 700, color: '#38bdf8' }}>
                    {chiefGuest.badge}
                  </div>
                </div>
                <div className="flex flex-col gap-3 flex-1">
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: '#34d399', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                    {chiefGuest.subtitle}
                  </span>
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', color: '#f1f5f9', letterSpacing: '-0.03em' }}>
                    {chiefGuest.name}
                  </h3>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 600, color: '#38bdf8' }}>
                    {chiefGuest.role}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, color: '#94a3b8', lineHeight: 1.7 }}>
                    {chiefGuest.bio}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    {chiefGuest.highlights.map(b => (
                      <div key={b.text} className="flex items-center gap-1.5" style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#e2e8f0' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 17, color: b.color }}>{b.icon}</span>
                        {b.text}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Cash Prizes */}
              <div className="flex flex-col gap-8">
                <div className="flex flex-col items-center text-center gap-2">
                  <motion.span variants={fadeItem} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: '#38bdf8', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                    Bounties & Recognition
                  </motion.span>
                  <motion.h3 variants={fadeItem} style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#f1f5f9', letterSpacing: '-0.03em' }}>
                    {prizes.totalPool}
                  </motion.h3>
                  <motion.p variants={fadeItem} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#475569', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                    {prizes.disbursementNote}
                  </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {prizes.tiers.map(tier => (
                    <motion.div
                      key={tier.rank}
                      variants={popCard}
                      className={`glass-card card-pop rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-4 relative overflow-hidden ${tier.order} ${tier.rank.includes('1ST') ? 'border-cyan-400/30' : ''}`}
                      style={{
                        boxShadow: tier.rank.includes('1ST')
                          ? '0 0 60px rgba(56,189,248,0.12), 0 8px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)'
                          : undefined
                      }}
                    >
                      {tier.rank.includes('1ST') && (
                        <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-cyan-400/10 blur-2xl pointer-events-none" />
                      )}
                      <div className="relative z-10 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: tier.color }}>{tier.rank}</span>
                          <span className="material-symbols-outlined" style={{ fontSize: tier.rank.includes('1ST') ? 26 : 22, color: tier.color }}>{tier.icon}</span>
                        </div>
                        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: tier.rank.includes('1ST') ? 900 : 800, fontSize: tier.rank.includes('1ST') ? 44 : 36, color: '#f1f5f9', letterSpacing: '-0.04em' }}>
                          {tier.amount}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Certificate & Resume Enhancement Card */}
                <motion.div
                  variants={popCard}
                  className="glass-card card-pop rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-cyan-500/25 relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.06) 0%, rgba(10, 15, 26, 0.8) 100%)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
                  }}
                >
                  <div className="absolute top-0 right-0 w-64 h-full bg-cyan-400/5 blur-3xl pointer-events-none" />
                  <div className="flex items-center gap-4 relative z-10 w-full sm:w-auto">
                    <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0 text-cyan-400 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
                      <span className="material-symbols-outlined text-2xl">workspace_premium</span>
                    </div>
                    <div className="flex flex-col gap-0.5 text-center sm:text-left">
                      <span
                        style={{
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                          fontWeight: 700,
                          fontSize: 'clamp(0.95rem, 1.8vw, 1.12rem)',
                          color: '#f8fafc',
                          lineHeight: 1.45,
                        }}
                      >
                        {prizes.certificate.title} <span className="text-cyan-400 font-extrabold">{prizes.certificate.organization}</span>.
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 relative z-10 flex items-center px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30">
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: '#38bdf8', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                      {prizes.certificate.badge}
                    </span>
                  </div>
                </motion.div>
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
                    fontSize: 'clamp(2rem, 4vw, 3.2rem)',
                    color: '#f1f5f9',
                    letterSpacing: '-0.03em',
                  }}
                >
                  Frequently Asked Questions
                </motion.h2>
                <motion.span
                  variants={fadeItem}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#64748b',
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                  }}
                >
                  GOT QUESTIONS? WE&apos;VE GOT ANSWERS!
                </motion.span>
              </div>

              <div className="flex flex-col gap-3.5 sm:gap-4 w-full">
                {faqs.map((faq) => {
                  const isOpen = openFaq === faq.id;
                  return (
                    <motion.div
                      key={faq.id}
                      variants={popCard}
                      onMouseEnter={() => setOpenFaq(faq.id)}
                      onMouseLeave={() => setOpenFaq(null)}
                      className={`rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer ${
                        isOpen
                          ? 'border-emerald-500/40 bg-[#091120]/90 shadow-[0_0_30px_rgba(52,211,153,0.08)]'
                          : 'border-white/[0.08] bg-[#070b14]/70 hover:border-emerald-500/30 hover:bg-[#0a0f1d]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                        className="w-full px-6 py-5 sm:py-6 flex items-center justify-between text-left cursor-pointer gap-4"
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
                        <span className="text-xs shrink-0 text-slate-400 select-none transition-transform duration-200">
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
                            <div className="px-6 pb-6 pt-1 border-t border-white/[0.04]">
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
                    </motion.div>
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
              <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 600, fontSize: 13, color: '#64748b' }}>
                Solve-a-thon 2026-27 · VIT Chennai
              </span>
            </div>
            <div className="flex items-center" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: '#34d399' }}>
              SYSTEMS OPERATIONAL
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex flex-col gap-1">
              <p style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, color: '#94a3b8' }}>
                Organized by Solve-a-thon Technical Committee & Student Guild
              </p>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#475569' }}>
                Direct Enquiries: operations@solvathon.org
              </p>
            </div>
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#334155' }}>
              © 2026 SOLVE-A-THON. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>

      {/* ════════ PROBLEM STATEMENT DETAIL MODAL (SAME SIZE FOR ALL CARDS) ════════ */}
      {activeModalPS && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md transition-all duration-200"
          onClick={() => setActiveModalPS(null)}
        >
          {/* Bigger card: consistent uniform size for all cards */}
          <div 
            className="relative w-full max-w-[680px] h-[480px] sm:h-[500px] glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between border border-cyan-500/35 shadow-[0_0_60px_rgba(56,189,248,0.2)] bg-[#0a0f1d]/95 backdrop-blur-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{ boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 45px rgba(56, 189, 248, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.12)' }}
          >
            {/* Top ambient aura */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-28 bg-cyan-500/10 blur-3xl pointer-events-none" />

            {/* Top Bar: Track Badge + Download Poster Button */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 relative z-10 shrink-0">
              <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30">
                <span className="material-symbols-outlined text-cyan-400 text-lg">{activeModalPS.icon}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: '#38bdf8', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                  {activeModalPS.track}
                </span>
              </div>

              <a
                href={getPosterUrl(activeModalPS.id)}
                download={`Solve-A-Thon-2026-${activeModalPS.id}-Poster.${getPosterUrl(activeModalPS.id).split('.').pop()}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-bold transition-all shadow-md shadow-cyan-500/20 group cursor-pointer"
                title="Download Infographic Poster"
              >
                <span className="material-symbols-outlined text-sm group-hover:translate-y-0.5 transition-transform">
                  download
                </span>
                <span>Download Poster</span>
              </a>
            </div>

            {/* Problem Statement Title at the Top */}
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

            {/* Detailed Description Below It */}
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

            {/* Footer Row */}
            <div className="pt-4 mt-2 border-t border-white/10 flex items-center justify-between relative z-10 shrink-0">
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
