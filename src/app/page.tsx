"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { getParticipantCount } from '@/actions/stats';
import { getSystemSettings } from '@/actions/team';
import { useAuth } from '@/context/AuthContext';
import { themes } from '@/data/themes';
import committeeMembers from '@/data/committee.json';
import timelineMilestones from '@/data/timeline.json';
import chiefGuest from '@/data/chiefGuest.json';
import prizes from '@/data/prizes.json';
import eventConfig from '@/data/eventConfig.json';
import faqs from '@/data/faqs.json';
import './homepage.css';

/* ═══════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════ */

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
   ANIMATION VARIANTS
   ═══════════════════════════════════════════ */
const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5, staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

const scaleUp: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 200, damping: 20 },
  },
};

/* ═══════════════════════════════════════════
   SCROLL-AWARE SECTION
   ═══════════════════════════════════════════ */
function ScrollSection({
  children,
  className,
  id,
  style,
  variants = staggerContainer,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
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
      setIsInView(rect.top < windowHeight - 60);
    };
    check();

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => { check(); ticking = false; });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <motion.section
      ref={ref as React.Ref<HTMLElement>}
      variants={variants}
      initial="hidden"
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
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    getSystemSettings().then((res) => {
      if (res?.targetDate) {
        try { localStorage.setItem('solvathon_target_date', res.targetDate); } catch {}
        setTargetDate(new Date(res.targetDate));
      }
      setTimerReady(true);
    }).catch(() => {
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

  useEffect(() => {
    const fetch_ = async () => {
      const c = await getParticipantCount();
      setRawCount(c < 100 ? 100 : c);
    };
    fetch_();
    const id = setInterval(fetch_, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { l: 'Problem Statements', id: 'problems' },
    { l: 'Timeline', id: 'timeline' },
    { l: 'Committee', id: 'committee' },
    { l: 'Prizes', id: 'guests-prizes' },
    { l: 'FAQ', id: 'faq' },
  ];

  const countdownUnits = [
    { value: String(timeLeft.days).padStart(2, '0'), label: 'Days' },
    { value: String(timeLeft.hours).padStart(2, '0'), label: 'Hours' },
    { value: String(timeLeft.minutes).padStart(2, '0'), label: 'Minutes' },
    { value: String(timeLeft.seconds).padStart(2, '0'), label: 'Seconds' },
  ];

  const statItems = [
    { val: `${Math.max(100, participantCount)}+`, label: 'Registered' },
    { val: '24h', label: 'Hackathon' },
    { val: 'VIT', label: 'Chennai' },
    { val: '₹1L', label: 'Prizes' },
  ];

  return (
    <div className="homepage-redesign">
      {/* Session Expired Banner */}
      {sessionExpiredNotice && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] max-w-lg w-[92%] hp-session-banner px-4 py-3.5 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 shrink-0">
              <span className="material-symbols-outlined text-lg">schedule</span>
            </div>
            <div>
              <p className="text-xs font-bold hp-font-label" style={{ color: 'var(--hp-text-primary)' }}>Session Expired</p>
              <p className="text-[11px] hp-font-mono" style={{ color: 'var(--hp-text-secondary)' }}>
                You have been safely returned to the home screen. Sign in anytime when ready.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSessionExpiredNotice(false)}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
            style={{ color: 'var(--hp-text-tertiary)' }}
            title="Dismiss"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════
         NAVIGATION
         ══════════════════════════════════════ */}
      <header className="fixed top-0 w-full z-50">
        <div className={`mx-3 sm:mx-6 mt-3 rounded-2xl hp-nav ${scrolled ? 'scrolled' : ''}`}>
          <div className="h-16 max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <img
                src="/logo.png"
                alt="Solve-a-thon Logo"
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain transition-transform group-hover:scale-105"
              />
              <div className="hidden sm:flex flex-col leading-none">
                <span className="hp-font-label font-bold text-sm" style={{ color: 'var(--hp-text-primary)', letterSpacing: '-0.02em' }}>
                  Solve-a-thon
                </span>
                <span className="hp-font-mono text-[10px] font-medium" style={{ color: 'var(--hp-text-tertiary)', letterSpacing: '0.05em' }}>
                  2026-27
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden xl:flex items-center gap-7">
              {navLinks.map(n => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  onClick={e => scrollTo(e, n.id)}
                  className="hp-nav-link hp-font-label"
                >
                  {n.l}
                </a>
              ))}
              <Link href="/hostel-team" className="hp-nav-link hp-font-label">Hostel Team</Link>
              <Link href="/rules" className="hp-nav-link hp-font-label">Rules</Link>
            </nav>

            {/* CTA + Mobile Menu Toggle */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href={isAdmin ? "/admin" : user ? "/profile" : "/register"}
                className={`hp-btn-primary hp-font-label text-[13px] ${isAdmin ? 'admin' : ''}`}
              >
                {isAdmin ? "Admin Portal" : user ? "Dashboard" : "Register / Login"}
              </Link>
              {/* Mobile hamburger */}
              <button
                type="button"
                className="xl:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--hp-text-secondary)' }}>
                  {mobileMenuOpen ? (
                    <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>
                  ) : (
                    <><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="xl:hidden overflow-hidden border-t"
                style={{ borderColor: 'var(--hp-border-light)' }}
              >
                <div className="px-4 py-4 flex flex-col gap-1">
                  {navLinks.map(n => (
                    <a
                      key={n.id}
                      href={`#${n.id}`}
                      onClick={e => scrollTo(e, n.id)}
                      className="hp-nav-link hp-font-label py-2.5 px-3 rounded-lg hover:bg-gray-50 transition-colors block"
                    >
                      {n.l}
                    </a>
                  ))}
                  <Link href="/hostel-team" className="hp-nav-link hp-font-label py-2.5 px-3 rounded-lg hover:bg-gray-50 transition-colors block">Hostel Team</Link>
                  <Link href="/rules" className="hp-nav-link hp-font-label py-2.5 px-3 rounded-lg hover:bg-gray-50 transition-colors block">Rules</Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* ══════════════════════════════════════
         MAIN CONTENT
         ══════════════════════════════════════ */}
      <main className="w-full pt-24 overflow-x-clip">

        {/* ════════ HERO SECTION ════════ */}
        <ScrollSection id="hero" className="hp-hero px-4 sm:px-6 lg:px-8">
          <div className="hp-hero-gradient" />
          <div className="max-w-[1400px] w-full mx-auto relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center py-12 lg:py-0">
              {/* Left — Text */}
              <div className="flex flex-col items-start gap-6 lg:gap-7">
                <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full" style={{ background: 'var(--hp-cyan-soft)', border: '1px solid rgba(19, 184, 213, 0.15)' }}>
                  <span className="hp-section-label" style={{ letterSpacing: '0.12em', fontSize: '10px' }}>
                    VIT Chennai · Hostellite Hackathon
                  </span>
                </motion.div>

                <motion.h1 variants={fadeUp} className="hp-hero-title hp-font-display flex flex-col">
                  <span>SOLVE</span>
                  <div className="flex items-baseline gap-1">
                    <span className="accent">-A-</span>
                    <span>THON</span>
                  </div>
                  <span className="hp-font-mono text-sm font-semibold mt-2" style={{ color: 'var(--hp-text-tertiary)', letterSpacing: '0.1em' }}>
                    2026-27
                  </span>
                </motion.h1>

                <motion.p variants={fadeUp} className="hp-font-body text-base max-w-lg" style={{ color: 'var(--hp-text-secondary)', lineHeight: 1.7 }}>
                  VIT Chennai&apos;s premier hackathon exclusively for hostellites. 24 hours of nocturnal engineering, distributed systems, and real campus challenges.
                </motion.p>

                <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-4">
                  <Link
                    href={isAdmin ? "/admin" : user ? "/profile" : "/register"}
                    className={`hp-btn-primary hp-font-label ${isAdmin ? 'admin' : ''}`}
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
                    onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); document.getElementById('problems')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                    className="hp-btn-secondary hp-font-label"
                  >
                    <svg className="w-4 h-4 shrink-0" style={{ color: 'var(--hp-text-secondary)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="4 17 10 11 4 5" />
                      <line x1="12" y1="19" x2="20" y2="19" />
                    </svg>
                    View Challenges
                  </a>
                </motion.div>
              </div>

              {/* Right — Spatial Visual */}
              <motion.div variants={fadeIn} className="flex justify-center lg:justify-end">
                <div className="hp-spatial-container">
                  <div className="hp-spatial-ring hp-spatial-ring-1">
                    <div className="hp-spatial-dot" style={{ top: '10%', left: '50%' }} />
                  </div>
                  <div className="hp-spatial-ring hp-spatial-ring-2">
                    <div className="hp-spatial-dot" style={{ bottom: '15%', right: '10%' }} />
                  </div>
                  <div className="hp-spatial-ring hp-spatial-ring-3">
                    <div className="hp-spatial-dot" style={{ top: '50%', left: '5%' }} />
                  </div>
                  <div className="hp-spatial-core">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="hp-font-display text-5xl sm:text-6xl font-black" style={{ color: 'var(--hp-accent)', opacity: 0.15 }}>S</div>
                      </div>
                    </div>
                  </div>
                  {/* Decorative floating elements */}
                  <div className="absolute top-[18%] right-[12%] w-16 h-16 rounded-2xl border rotate-12" style={{ borderColor: 'rgba(19, 184, 213, 0.12)', background: 'rgba(228, 248, 252, 0.3)' }} />
                  <div className="absolute bottom-[22%] left-[8%] w-10 h-10 rounded-xl border -rotate-6" style={{ borderColor: 'rgba(108, 124, 240, 0.12)', background: 'rgba(234, 240, 255, 0.3)' }} />
                  <div className="absolute top-[55%] right-[5%] w-3 h-3 rounded-full" style={{ background: 'var(--hp-accent)', opacity: 0.2 }} />
                </div>
              </motion.div>
            </div>
          </div>
        </ScrollSection>

        {/* ════════ EVENT STATISTICS ════════ */}
        <ScrollSection className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="max-w-[1400px] mx-auto">
            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-8 sm:gap-16 lg:gap-20 py-8 sm:py-10 px-6 rounded-2xl" style={{ background: 'var(--hp-bg-secondary)' }}>
              {statItems.map((s, i) => (
                <React.Fragment key={s.label}>
                  {i > 0 && <div className="hidden sm:block w-px h-12" style={{ background: 'var(--hp-border)' }} />}
                  <div className="hp-stat-item">
                    <span className="hp-stat-number hp-font-display">{s.val}</span>
                    <span className="hp-stat-label hp-font-mono">{s.label}</span>
                  </div>
                </React.Fragment>
              ))}
            </motion.div>
          </div>
        </ScrollSection>

        {/* ════════ REGISTRATION COUNTDOWN ════════ */}
        <ScrollSection className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-[1400px] mx-auto flex flex-col items-center gap-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <motion.span variants={fadeUp} className="hp-section-label hp-font-mono">Registration Ends In</motion.span>
              <motion.h2 variants={fadeUp} className="hp-section-title hp-font-display">
                Don&apos;t Miss Out
              </motion.h2>
            </div>

            <motion.div
              variants={fadeUp}
              className="flex items-start gap-3 sm:gap-5 flex-wrap justify-center"
              style={{ opacity: timerReady ? 1 : 0, transition: 'opacity 0.4s ease' }}
              suppressHydrationWarning
            >
              {countdownUnits.map((unit, i) => (
                <React.Fragment key={unit.label}>
                  {i > 0 && <span className="hp-countdown-separator hp-font-display">:</span>}
                  <div className="hp-countdown-unit" suppressHydrationWarning>
                    <span className="hp-countdown-number hp-font-display" suppressHydrationWarning>{unit.value}</span>
                    <span className="hp-countdown-label hp-font-mono">{unit.label}</span>
                  </div>
                </React.Fragment>
              ))}
            </motion.div>
          </div>
        </ScrollSection>

        {/* ════════ THEMES & PROBLEM STATEMENTS ════════ */}
        <ScrollSection className="w-full py-16 sm:py-24 overflow-hidden" id="problems">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-10">
            <div className="flex flex-col items-center text-center gap-3">
              <motion.span variants={fadeUp} className="hp-section-label hp-font-mono">5 Official Tracks</motion.span>
              <motion.h2 variants={fadeUp} className="hp-section-title hp-font-display">
                Themes &amp; Problem Statements
              </motion.h2>
              <motion.p variants={fadeUp} className="hp-section-subtitle hp-font-body">
                Explore each theme and inspect its dedicated problem statements, technical requirements, and official dossier.
              </motion.p>
            </div>
          </div>

          {/* Horizontal scrolling track cards */}
          <motion.div variants={fadeUp} className="relative w-full overflow-hidden py-4">
            {/* Edge fades */}
            <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-40 z-10 pointer-events-none" style={{ background: 'linear-gradient(90deg, var(--hp-bg), transparent)' }} />
            <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-40 z-10 pointer-events-none" style={{ background: 'linear-gradient(270deg, var(--hp-bg), transparent)' }} />

            <div className="hp-marquee-track">
              {/* Track Group 1 */}
              <div className="flex gap-6 pr-6 shrink-0">
                {[...themes, ...themes, ...themes].map((theme, i) => (
                  <Link
                    key={`t1-${theme.id}-${i}`}
                    href={`/themes/${theme.slug}`}
                    className="hp-track-card group"
                    style={{ textDecoration: 'none' }}
                  >
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: theme.color, opacity: 0, transition: 'opacity 0.3s' }} className="group-hover:!opacity-100" />
                    <div className="hp-track-icon-wrap" style={{ background: `${theme.color}10`, border: `1px solid ${theme.color}20` }}>
                      <span className="material-symbols-outlined text-2xl transition-colors" style={{ color: theme.color }}>
                        {theme.icon}
                      </span>
                    </div>
                    <h3 className="hp-font-label font-bold text-[15px] leading-snug" style={{ color: 'var(--hp-text-primary)' }}>
                      {theme.shortTitle}
                    </h3>
                    <p className="hp-font-body text-[13px] leading-relaxed line-clamp-3" style={{ color: 'var(--hp-text-secondary)' }}>
                      {theme.description}
                    </p>
                    <span className="hp-font-mono text-[11px] font-semibold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform" style={{ color: 'var(--hp-accent)' }}>
                      View Problem Statements →
                    </span>
                  </Link>
                ))}
              </div>
              {/* Track Group 2 (clone for seamless loop) */}
              <div className="flex gap-6 pr-6 shrink-0" aria-hidden="true">
                {[...themes, ...themes, ...themes].map((theme, i) => (
                  <Link
                    key={`t2-${theme.id}-${i}`}
                    href={`/themes/${theme.slug}`}
                    className="hp-track-card group"
                    style={{ textDecoration: 'none' }}
                  >
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: theme.color, opacity: 0, transition: 'opacity 0.3s' }} className="group-hover:!opacity-100" />
                    <div className="hp-track-icon-wrap" style={{ background: `${theme.color}10`, border: `1px solid ${theme.color}20` }}>
                      <span className="material-symbols-outlined text-2xl transition-colors" style={{ color: theme.color }}>
                        {theme.icon}
                      </span>
                    </div>
                    <h3 className="hp-font-label font-bold text-[15px] leading-snug" style={{ color: 'var(--hp-text-primary)' }}>
                      {theme.shortTitle}
                    </h3>
                    <p className="hp-font-body text-[13px] leading-relaxed line-clamp-3" style={{ color: 'var(--hp-text-secondary)' }}>
                      {theme.description}
                    </p>
                    <span className="hp-font-mono text-[11px] font-semibold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform" style={{ color: 'var(--hp-accent)' }}>
                      View Problem Statements →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </ScrollSection>

        {/* ════════ 24-HOUR HACKATHON TIMELINE ════════ */}
        <ScrollSection className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24" id="timeline">
          <div className="max-w-[1400px] mx-auto flex flex-col gap-12">
            <div className="flex flex-col items-center text-center gap-3">
              <motion.span variants={fadeUp} className="hp-section-label hp-font-mono">The Journey</motion.span>
              <motion.h2 variants={fadeUp} className="hp-section-title hp-font-display">
                24-Hour Hackathon Timeline
              </motion.h2>
            </div>

            {/* Desktop Horizontal Timeline */}
            <motion.div variants={fadeUp} className="hidden lg:block relative">
              <div className="relative flex items-center justify-between py-20">
                {/* Connecting line */}
                <div className="hp-timeline-line" />

                {timelineMilestones.map((m, idx) => {
                  const isUp = idx % 2 === 0;
                  return (
                    <div key={idx} className="hp-timeline-node" style={{ flexDirection: isUp ? 'column-reverse' : 'column' }}>
                      {/* Card */}
                      <div className="hp-timeline-card">
                        <div className="flex items-center justify-center mb-2">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${m.color}12`, border: `1px solid ${m.color}25` }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 16, color: m.color }}>{m.icon}</span>
                          </div>
                        </div>
                        <span className="hp-font-mono text-[10px] font-bold block mb-1" style={{ color: m.color }}>{m.time}</span>
                        <span className="hp-font-label font-bold text-[13px] leading-tight block" style={{ color: 'var(--hp-text-primary)' }}>{m.title}</span>
                        <p className="hp-font-body text-[11px] mt-1" style={{ color: 'var(--hp-text-secondary)' }}>{m.desc}</p>
                      </div>

                      {/* Connector */}
                      <div className="w-px h-8" style={{ background: `${m.color}30` }} />

                      {/* Dot */}
                      <div className="hp-timeline-dot" style={{ borderColor: m.color, boxShadow: `0 0 0 4px ${m.color}10` }} />
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Mobile Vertical Timeline */}
            <motion.div variants={fadeUp} className="lg:hidden relative pl-8">
              <div className="absolute left-3 top-0 bottom-0 w-[2px] rounded-full" style={{ background: 'linear-gradient(180deg, var(--hp-accent), #6C7CF0, #34d399, #a855f7, #f43f5e, #f59e0b)' }} />
              <div className="flex flex-col gap-6">
                {timelineMilestones.map((item, i) => (
                  <div key={i} className="relative flex flex-col gap-1.5 p-4 rounded-xl" style={{ background: 'var(--hp-surface)', border: '1px solid var(--hp-border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                    <div
                      className="absolute -left-[29px] top-4 w-[22px] h-[22px] rounded-full flex items-center justify-center"
                      style={{ background: 'var(--hp-bg)', border: `2px solid ${item.color}` }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 12, color: item.color }}>{item.icon}</span>
                    </div>
                    <span className="hp-font-mono text-[10px] font-bold" style={{ color: item.color }}>{item.time}</span>
                    <span className="hp-font-label font-extrabold text-base" style={{ color: 'var(--hp-text-primary)' }}>{item.title}</span>
                    <p className="hp-font-body text-[13px]" style={{ color: 'var(--hp-text-secondary)' }}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </ScrollSection>

        {/* ════════ COMMITTEE & DIRECTORS ════════ */}
        <ScrollSection className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24" id="committee" style={{ background: 'var(--hp-bg-secondary)' }}>
          <div className="max-w-[1400px] mx-auto flex flex-col gap-12">
            <div className="flex flex-col items-center text-center gap-3">
              <motion.span variants={fadeUp} className="hp-section-label hp-font-mono">Governance</motion.span>
              <motion.h2 variants={fadeUp} className="hp-section-title hp-font-display">
                Committee &amp; Directors
              </motion.h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto w-full">
              {(committeeMembers as Array<{name: string; role: string; img: string; tag?: string; desc?: string; jurisdiction?: string; email?: string}>).map((p) => (
                <motion.div variants={scaleUp} key={p.name} className="hp-profile-card">
                  <div className="relative overflow-hidden">
                    <img className="w-full h-60 object-cover" src={p.img} alt={p.name} loading="lazy" />
                    {p.tag && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg hp-font-mono text-[9px] font-bold" style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)', color: 'var(--hp-accent)' }}>
                        {p.tag}
                      </div>
                    )}
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col gap-2 flex-1">
                    <h4 className="hp-font-label font-bold text-base" style={{ color: 'var(--hp-text-primary)' }}>{p.name}</h4>
                    <span className="hp-font-mono text-[11px] font-semibold" style={{ color: 'var(--hp-accent)' }}>{p.role}</span>
                    {p.desc && (
                      <p className="hp-font-body text-[13px] leading-relaxed" style={{ color: 'var(--hp-text-secondary)' }}>{p.desc}</p>
                    )}
                    <div className="mt-auto pt-3 flex flex-col gap-1 hp-font-mono text-[9px]" style={{ color: 'var(--hp-text-tertiary)' }}>
                      {p.jurisdiction && <span>{p.jurisdiction}</span>}
                      {p.email && <span>{p.email}</span>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </ScrollSection>

        {/* ════════ CHIEF GUEST + PRIZES ════════ */}
        <ScrollSection className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24" id="guests-prizes">
          <div className="max-w-[1400px] mx-auto flex flex-col gap-16 sm:gap-20">

            {/* Distinguished Chief Guest */}
            <motion.div variants={scaleUp} className="hp-chief-card flex-col lg:flex-row items-stretch">
              <div className="w-full lg:w-2/5 relative shrink-0 overflow-hidden" style={{ background: 'var(--hp-bg-secondary)' }}>
                <img className="w-full h-full object-cover min-h-[280px]" src={chiefGuest.img} alt={chiefGuest.name} loading="lazy" />
                <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-lg hp-font-mono text-[9px] font-bold" style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)', color: 'var(--hp-accent)' }}>
                  {chiefGuest.badge}
                </div>
              </div>
              <div className="flex flex-col gap-4 p-6 sm:p-8 lg:p-10 flex-1 justify-center">
                <span className="hp-font-mono text-[10px] font-bold" style={{ color: '#34d399', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                  {chiefGuest.subtitle}
                </span>
                <h3 className="hp-font-display font-black text-2xl sm:text-3xl lg:text-4xl" style={{ color: 'var(--hp-text-primary)', letterSpacing: '-0.03em' }}>
                  {chiefGuest.name}
                </h3>
                <p className="hp-font-mono text-xs font-semibold" style={{ color: 'var(--hp-accent)' }}>
                  {chiefGuest.role}
                </p>
                <p className="hp-font-body text-[15px] leading-relaxed" style={{ color: 'var(--hp-text-secondary)' }}>
                  {chiefGuest.bio}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  {chiefGuest.highlights.map((b: {icon: string; text: string; color: string}) => (
                    <div key={b.text} className="flex items-center gap-2 hp-font-body text-[13px]" style={{ color: 'var(--hp-text-primary)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 17, color: b.color }}>{b.icon}</span>
                      {b.text}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Cash Prizes */}
            <div className="flex flex-col gap-10">
              <div className="flex flex-col items-center text-center gap-3">
                <motion.span variants={fadeUp} className="hp-section-label hp-font-mono">Bounties &amp; Recognition</motion.span>
                <motion.h3 variants={fadeUp} className="hp-section-title hp-font-display">{prizes.totalPool}</motion.h3>
                <motion.p variants={fadeUp} className="hp-font-mono text-[10px] font-semibold" style={{ color: 'var(--hp-text-tertiary)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                  {prizes.disbursementNote}
                </motion.p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {prizes.tiers.map((tier: {rank: string; icon: string; amount: string; color: string; order: string; desc: string; perks: string[]}) => (
                  <motion.div
                    key={tier.rank}
                    variants={scaleUp}
                    className={`hp-prize-card ${tier.order} ${tier.rank.includes('1ST') ? 'first' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="hp-font-mono text-[10px] font-bold" style={{ color: tier.color }}>{tier.rank}</span>
                      <span className="material-symbols-outlined" style={{ fontSize: tier.rank.includes('1ST') ? 28 : 24, color: tier.color }}>{tier.icon}</span>
                    </div>
                    <div className="hp-prize-amount hp-font-display" style={{ color: 'var(--hp-text-primary)' }}>
                      {tier.amount}
                    </div>
                    <p className="hp-font-body text-[13px] leading-relaxed" style={{ color: 'var(--hp-text-secondary)' }}>
                      {tier.desc}
                    </p>
                    {tier.perks && (
                      <div className="flex flex-col gap-1 pt-2">
                        {tier.perks.map((perk: string) => (
                          <span key={perk} className="hp-font-mono text-[10px] font-semibold" style={{ color: 'var(--hp-text-tertiary)' }}>{perk}</span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Certificate Card */}
              <motion.div
                variants={scaleUp}
                className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl"
                style={{
                  background: 'linear-gradient(135deg, var(--hp-cyan-soft) 0%, var(--hp-surface) 60%)',
                  border: '1px solid rgba(19, 184, 213, 0.15)',
                }}
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(19, 184, 213, 0.08)', border: '1px solid rgba(19, 184, 213, 0.15)' }}>
                    <span className="material-symbols-outlined text-2xl" style={{ color: 'var(--hp-accent)' }}>workspace_premium</span>
                  </div>
                  <span className="hp-font-label font-semibold text-[15px] leading-snug" style={{ color: 'var(--hp-text-primary)' }}>
                    {prizes.certificate.title} <span className="font-extrabold" style={{ color: 'var(--hp-accent)' }}>{prizes.certificate.organization}</span>.
                  </span>
                </div>
                <div className="shrink-0 flex items-center px-3.5 py-1.5 rounded-full" style={{ background: 'rgba(19, 184, 213, 0.06)', border: '1px solid rgba(19, 184, 213, 0.15)' }}>
                  <span className="hp-font-mono text-[10px] font-bold" style={{ color: 'var(--hp-accent)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                    {prizes.certificate.badge}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </ScrollSection>

        {/* ════════ FREQUENTLY ASKED QUESTIONS ════════ */}
        <ScrollSection className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24" id="faq" style={{ background: 'var(--hp-bg-secondary)' }}>
          <div className="max-w-[800px] mx-auto flex flex-col gap-10">
            <div className="flex flex-col items-start gap-2">
              <motion.h2 variants={fadeUp} className="hp-section-title hp-font-display">
                Frequently Asked Questions
              </motion.h2>
              <motion.span variants={fadeUp} className="hp-font-mono text-[11px] font-semibold" style={{ color: 'var(--hp-text-tertiary)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                Got questions? We&apos;ve got answers!
              </motion.span>
            </div>

            <div className="flex flex-col">
              {faqs.map((faq: {id: string; question: string; answer: string}) => {
                const isOpen = openFaq === faq.id;
                return (
                  <motion.div key={faq.id} variants={fadeUp} className="hp-faq-item">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      className="hp-faq-trigger"
                      aria-expanded={isOpen}
                    >
                      <span className="hp-font-label font-semibold text-base" style={{ color: isOpen ? 'var(--hp-accent)' : 'var(--hp-text-primary)' }}>
                        {faq.question}
                      </span>
                      <svg className={`hp-faq-chevron ${isOpen ? 'open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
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
                          <div className="pb-6">
                            <p className="hp-font-body text-[15px] leading-relaxed" style={{ color: 'var(--hp-text-secondary)' }}>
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
        </ScrollSection>

      </main>

      {/* ══════════════════════════════════════
         FOOTER
         ══════════════════════════════════════ */}
      <footer className="hp-footer">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="Solve-a-thon Logo" className="w-7 h-7 object-contain" />
              <span className="hp-font-label font-semibold text-[13px]" style={{ color: 'var(--hp-text-secondary)' }}>
                Solve-a-thon 2026-27 · VIT Chennai
              </span>
            </div>
            <div className="flex items-center hp-font-mono text-[10px] font-bold" style={{ color: '#34d399' }}>
              SYSTEMS OPERATIONAL
            </div>
          </div>
          <div className="hp-divider" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <p className="hp-font-label text-[13px]" style={{ color: 'var(--hp-text-secondary)' }}>
                Organized by Solve-a-thon Technical Committee &amp; Student Guild
              </p>
              <p className="hp-font-mono text-[10px]" style={{ color: 'var(--hp-text-tertiary)' }}>
                Direct Enquiries: operations@solvathon.org
              </p>
            </div>
            <p className="hp-font-mono text-[10px]" style={{ color: 'var(--hp-text-tertiary)' }}>
              © 2026 SOLVE-A-THON. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
