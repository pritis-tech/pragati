import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  Menu,
  X,
  Check,
  User,
  Briefcase,
  Sparkles,
  Mail,
  Search,
  Sun,
  Moon,
  Bookmark,
  FileText,
  ScanLine,
  MapPin,
  Phone,
  Eye,
  EyeOff,
} from "lucide-react";

/**
 * PRAGATI — Unified Editorial Luxury × AI Intelligence Design System
 * MERN-ready React component (drop into src/App.jsx or src/pages/PragatiLanding.jsx).
 * Includes:
 * - Complete CSS design tokens (Light Mode + Midnight Blue Dark Mode)
 * - Floating warm ivory glassmorphism capsule navbar (bold PRAGATI + bold nav items)
 * - Short continuous intro loader with gently opening AI eye
 * - Hero section with Ambient Chromatic Motion blobs, AI Eye panel & mint search bar
 * - Cohesive Home, About Us, Resume (AI Scanner), Jobs, and Contact views
 * - Candidate & Recruiter Sign Up modal ready to wire to Express/MongoDB endpoints
 */

const DESIGN_SYSTEM_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Great+Vibes&display=swap');

  .pragati-root {
    --bg: #F3E4D2;
    --surface: #FBF9E6;
    --surface-alt: #EFECC8;
    --ink: #0A3323;
    --text: #274236;
    --muted: #5E6E58;

    --teal: #105666;
    --blue: #105666;
    --orchid: #D3968C;
    --violet: #0A3323;
    --gold: #839958;
    --mint: rgba(131, 153, 88, 0.18);
    --lavender: rgba(211, 150, 140, 0.22);
    --border: rgba(10, 51, 35, 0.12);
    --nav-bg: rgba(251, 249, 230, 0.82);
    --nav-border: rgba(10, 51, 35, 0.14);

    --gradient-primary: linear-gradient(110deg, #0A3323, #105666);
    --gradient-ai: linear-gradient(110deg, #105666, #839958);
    --gradient-highlight: linear-gradient(90deg, #0A3323, #105666, #839958, #D3968C);

    --font-heading: 'Times New Roman', Times, Georgia, serif;
    --font-cinzel: 'Cinzel', 'Times New Roman', Times, serif;
    --font-script: 'Brittany Signature', 'Brittany', 'Great Vibes', cursive;
    --font-body: 'Times New Roman', Times, Georgia, serif;

    --radius-sm: 12px;
    --radius-md: 18px;
    --radius-lg: 24px;
    --radius-xl: 30px;
    --radius-pill: 999px;

    --shadow-soft: 0 8px 28px rgba(10, 51, 35, 0.08);
    --shadow-card: 0 14px 40px rgba(10, 51, 35, 0.11);
    --shadow-glow: 0 0 28px rgba(16, 86, 102, 0.22);
    --shadow-ai: 0 10px 28px rgba(131, 153, 88, 0.28);

    background-color: var(--bg);
    color: var(--ink);
    font-family: var(--font-body);
    transition: background-color 300ms ease, color 300ms ease;
  }

  .pragati-root.pragati-dark {
    --bg: #0A3323;
    --surface: #103F2D;
    --surface-alt: #144A36;
    --ink: #F7F4D5;
    --text: #DCE4CC;
    --muted: #A9BC98;

    --teal: #839958;
    --blue: #D3968C;
    --orchid: #D3968C;
    --violet: #105666;
    --gold: #839958;
    --mint: rgba(131, 153, 88, 0.24);
    --lavender: rgba(211, 150, 140, 0.24);
    --border: rgba(247, 244, 213, 0.14);
    --nav-bg: rgba(10, 51, 35, 0.84);
    --nav-border: rgba(247, 244, 213, 0.16);

    --gradient-primary: linear-gradient(110deg, #839958, #105666);
    --gradient-ai: linear-gradient(110deg, #D3968C, #105666);
    --gradient-highlight: linear-gradient(90deg, #F7F4D5, #839958, #D3968C);

    --shadow-soft: 0 8px 30px rgba(0, 0, 0, 0.28);
    --shadow-card: 0 15px 45px rgba(0, 0, 0, 0.36);
    --shadow-glow: 0 0 32px rgba(131, 153, 88, 0.28);
    --shadow-ai: 0 10px 32px rgba(211, 150, 140, 0.26);
  }

  .pragati-root,
  .pragati-root button,
  .pragati-root input,
  .pragati-root textarea {
    font-family: 'Times New Roman', Times, Georgia, serif;
  }

  .pragati-root ::selection {
    background: var(--mint);
    color: var(--ink);
  }

  .font-heading {
    font-family: var(--font-heading);
  }

  .font-cinzel {
    font-family: var(--font-cinzel);
  }

  .font-celestia {
    font-family: var(--font-script);
    font-weight: 400;
    line-height: 1.18;
  }

  .font-body {
    font-family: var(--font-body);
  }

  .script-text,
  .pragati-gradient-text {
    background: var(--gradient-highlight);
    background-size: 200% 200%;
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: gradientFlow 9s ease infinite;
  }

  .script-text {
    font-family: var(--font-script);
    font-weight: 400;
  }

  /* Floating Glassmorphism Capsule Navbar */
  .glass-nav {
    background: var(--nav-bg);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--nav-border);
    box-shadow: var(--shadow-soft);
    border-radius: 30px;
  }

  .pragati-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-soft);
    transition: transform 240ms ease, box-shadow 240ms ease, border-color 240ms ease;
  }

  .pragati-card-hover:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-card);
  }

  .pragati-ai-panel {
    background: var(--surface);
    border: 1px solid rgba(32, 183, 169, 0.22);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-card), var(--shadow-glow);
  }

  .btn-primary {
    background: var(--gradient-primary);
    color: #FFFFFF;
    border-radius: var(--radius-pill);
    transition: transform 250ms ease, box-shadow 250ms ease;
  }
  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-glow);
  }

  .btn-ai {
    background: var(--gradient-ai);
    color: #FFFFFF;
    border-radius: var(--radius-pill);
    transition: transform 250ms ease, box-shadow 250ms ease;
  }
  .btn-ai:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-ai);
  }

  .nav-pill-active {
    background: var(--gradient-primary);
    color: #FFFFFF !important;
    box-shadow: 0 6px 18px rgba(32, 183, 169, 0.24);
  }

  html {
    scroll-behavior: smooth;
  }

  /* Global decorative drifting gradient blobs across every page */
  .pragati-ambient-layer {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }

  .pragati-hero {
    position: relative;
    isolation: isolate;
    background: transparent;
  }

  /* Tactile tap / click ripple ring */
  @keyframes pragatiTapPulse {
    0% {
      transform: translate(-50%, -50%) scale(0.25);
      opacity: 0.75;
    }
    100% {
      transform: translate(-50%, -50%) scale(2.4);
      opacity: 0;
    }
  }

  .pragati-tap-ripple {
    position: absolute;
    width: 36px;
    height: 36px;
    border-radius: 9999px;
    pointer-events: none;
    background: radial-gradient(circle, rgba(247, 244, 213, 0.7) 0%, rgba(131, 153, 88, 0.4) 55%, transparent 75%);
    animation: pragatiTapPulse 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  .gradient-blob {
    position: absolute;
    width: 380px;
    height: 380px;
    border-radius: 50%;
    filter: blur(82px);
    opacity: 0.52;
    z-index: -1;
    pointer-events: none;
    will-change: transform, opacity;
  }

  .blob-one {
    background: #20B7A9;
    top: -80px;
    left: -60px;
    animation: driftOrbitOne 7s ease-in-out infinite;
  }

  .blob-two {
    background: #AA43A6;
    right: -80px;
    top: 14%;
    animation: driftOrbitTwo 7s ease-in-out infinite;
    animation-delay: -1.8s;
  }

  .blob-three {
    background: #3479E5;
    bottom: -120px;
    left: 32%;
    animation: driftOrbitThree 7s ease-in-out infinite;
    animation-delay: -3.5s;
  }

  .blob-four {
    background: #F4B998;
    width: 320px;
    height: 320px;
    top: 46%;
    left: 8%;
    animation: driftOrbitFour 7s ease-in-out infinite;
    animation-delay: -5.2s;
  }

  @keyframes driftOrbitOne {
    0%   { transform: translate(0px, 0px) scale(0.8); opacity: 0.28; }
    25%  { transform: translate(85px, 45px) scale(1.18); opacity: 0.62; }
    50%  { transform: translate(45px, 105px) scale(1.24); opacity: 0.55; }
    75%  { transform: translate(-35px, 55px) scale(0.88); opacity: 0.34; }
    100% { transform: translate(0px, 0px) scale(0.8); opacity: 0.28; }
  }

  @keyframes driftOrbitTwo {
    0%   { transform: translate(0px, 0px) scale(0.82); opacity: 0.26; }
    25%  { transform: translate(-80px, 52px) scale(1.2); opacity: 0.6; }
    50%  { transform: translate(-115px, -25px) scale(0.92); opacity: 0.42; }
    75%  { transform: translate(-35px, -68px) scale(1.14); opacity: 0.54; }
    100% { transform: translate(0px, 0px) scale(0.82); opacity: 0.26; }
  }

  @keyframes driftOrbitThree {
    0%   { transform: translate(0px, 0px) scale(0.84); opacity: 0.28; }
    25%  { transform: translate(75px, -60px) scale(1.22); opacity: 0.6; }
    50%  { transform: translate(-45px, -90px) scale(1.12); opacity: 0.52; }
    75%  { transform: translate(-85px, -28px) scale(0.86); opacity: 0.32; }
    100% { transform: translate(0px, 0px) scale(0.84); opacity: 0.28; }
  }

  @keyframes driftOrbitFour {
    0%   { transform: translate(0px, 0px) scale(0.78); opacity: 0.24; }
    25%  { transform: translate(68px, -48px) scale(1.2); opacity: 0.58; }
    50%  { transform: translate(98px, 32px) scale(0.9); opacity: 0.38; }
    75%  { transform: translate(28px, 68px) scale(1.16); opacity: 0.52; }
    100% { transform: translate(0px, 0px) scale(0.78); opacity: 0.24; }
  }

  @keyframes gradientFlow {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes floatGentle {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-8px); }
  }

  @keyframes pragatiFadeUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes pragatiLineExpand {
    0% { transform: scaleX(0); opacity: 0.3; }
    100% { transform: scaleX(1); opacity: 1; }
  }

  /* AI Scanning light sweep across resume */
  @keyframes aiScanSweep {
    0% { transform: translateY(-10%); opacity: 0; }
    15% { opacity: 1; }
    85% { opacity: 1; }
    100% { transform: translateY(260px); opacity: 0; }
  }

  /* Eye animations: gentle iris expand/contract, subtle pupil shift, occasional soft blink */
  @keyframes irisSubtleBreathe {
    0%, 100% { transform: scale(0.94); }
    50% { transform: scale(1.06); }
  }

  @keyframes pupilSubtleShift {
    0%, 100% { transform: translate(0px, 0px); }
    25% { transform: translate(2.8px, -0.8px); }
    55% { transform: translate(-2.4px, 0.7px); }
    80% { transform: translate(1.2px, 0.4px); }
  }

  @keyframes eyeOccasionalBlink {
    0%, 88%, 94%, 100% { transform: scaleY(1); }
    91% { transform: scaleY(0.08); }
  }

  @keyframes eyeAuraGlow {
    0%, 100% { opacity: 0.45; transform: scale(0.96); }
    50% { opacity: 0.85; transform: scale(1.06); }
  }

  @keyframes loaderEyeOpen {
    0% { transform: scaleY(0.06); opacity: 0.4; }
    48% { transform: scaleY(1); opacity: 1; }
    100% { transform: scaleY(1); opacity: 1; }
  }

  @keyframes loaderPupilShift {
    0%, 35% { transform: translate(0px, 0px); }
    65% { transform: translate(2.4px, -0.5px); }
    100% { transform: translate(0px, 0px); }
  }

  @keyframes loaderGlowAppear {
    0%, 25% { opacity: 0; transform: scale(0.7); }
    100% { opacity: 0.9; transform: scale(1.08); }
  }

  @keyframes ringSlowRotate {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .pragati-fade-up { animation: pragatiFadeUp 620ms cubic-bezier(0.22, 1, 0.36, 1) both; }
  .pragati-fade-up-1 { animation: pragatiFadeUp 680ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both; }
  .pragati-fade-up-2 { animation: pragatiFadeUp 720ms cubic-bezier(0.22, 1, 0.36, 1) 240ms both; }
  .pragati-float { animation: floatGentle 6s ease-in-out infinite; }
  .pragati-line-expand {
    transform-origin: left center;
    animation: pragatiLineExpand 900ms cubic-bezier(0.22, 1, 0.36, 1) 140ms both;
  }
  .pragati-scan-beam { animation: aiScanSweep 2.4s ease-in-out infinite; }
  .pragati-iris-breathe {
    transform-box: fill-box;
    transform-origin: center;
    animation: irisSubtleBreathe 5.2s ease-in-out infinite;
  }
  .pragati-pupil-shift {
    transform-box: fill-box;
    transform-origin: center;
    animation: pupilSubtleShift 7.6s ease-in-out infinite;
  }
  .pragati-eye-lid {
    transform-box: fill-box;
    transform-origin: center;
    animation: eyeOccasionalBlink 10.5s ease-in-out infinite;
  }
  .pragati-eye-glow {
    transform-box: fill-box;
    transform-origin: center;
    animation: eyeAuraGlow 5.8s ease-in-out infinite;
  }
  .pragati-loader-lid {
    transform-box: fill-box;
    transform-origin: center;
    animation: loaderEyeOpen 1.35s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .pragati-loader-pupil {
    transform-box: fill-box;
    transform-origin: center;
    animation: loaderPupilShift 1.4s ease-in-out 0.15s both;
  }
  .pragati-loader-glow {
    transform-box: fill-box;
    transform-origin: center;
    animation: loaderGlowAppear 1.2s ease-out 0.25s both;
  }
  .pragati-ring-spin {
    transform-box: fill-box;
    transform-origin: center;
    animation: ringSlowRotate 46s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .gradient-blob,
    .script-text,
    .pragati-fade-up,
    .pragati-fade-up-1,
    .pragati-fade-up-2,
    .pragati-float,
    .pragati-line-expand,
    .pragati-scan-beam,
    .pragati-iris-breathe,
    .pragati-pupil-shift,
    .pragati-eye-lid,
    .pragati-eye-glow,
    .pragati-loader-lid,
    .pragati-loader-pupil,
    .pragati-loader-glow,
    .pragati-ring-spin {
      animation: none !important;
      transform: none !important;
      opacity: 1 !important;
    }
    .gradient-blob { opacity: 0.28 !important; }
  }
`;

const SAMPLE_JOBS = [
  {
    id: "job-1",
    title: "Frontend Engineer (React & Design Systems)",
    company: "Lumina Studio",
    location: "Bengaluru · Hybrid",
    match: 94,
    type: "Full-time",
    skills: ["React", "Tailwind CSS", "Design Systems"],
    tagTone: "mint",
  },
  {
    id: "job-2",
    title: "Full-Stack MERN Developer",
    company: "Neev AI Careers",
    location: "Kolkata · Remote",
    match: 91,
    type: "Full-time",
    skills: ["MongoDB", "Express", "React", "Node.js"],
    tagTone: "lavender",
  },
  {
    id: "job-3",
    title: "Associate Product Designer",
    company: "Aarambh Labs",
    location: "Mumbai · Hybrid",
    match: 88,
    type: "Full-time",
    skills: ["UI Systems", "Prototyping", "Editorial UX"],
    tagTone: "mint",
  },
  {
    id: "job-4",
    title: "AI Workflow & Data Analyst",
    company: "Kiran Insights",
    location: "Remote · India",
    match: 85,
    type: "Internship / Entry",
    skills: ["Python", "SQL", "Prompt Evaluation"],
    tagTone: "lavender",
  },
];

const RESUME_PROFILES = {
  mern: {
    label: "MERN Developer",
    score: 88,
    summary: "Strong React & Node.js fundamentals; adding quantified API impact boosts recruiter callbacks.",
    strengths: ["React Components", "MongoDB Modeling", "REST APIs", "Tailwind UI"],
    gaps: ["System Design Notes", "Automated Testing (Jest)"],
    roadmap: [
      { skill: "API Performance & Caching", progress: 78 },
      { skill: "Frontend Accessibility & UX", progress: 92 },
      { skill: "Unit & Integration Testing", progress: 48 },
    ],
  },
  design: {
    label: "Product Designer",
    score: 92,
    summary: "Cohesive visual craft and typography hierarchy; highlight measurable conversion outcomes.",
    strengths: ["Design Tokens", "Editorial Grids", "Figma Systems", "Prototyping"],
    gaps: ["Usability Metrics", "Handoff Specs"],
    roadmap: [
      { skill: "Design System Architecture", progress: 94 },
      { skill: "Micro-interaction Motion", progress: 84 },
      { skill: "Quantitative UX Research", progress: 56 },
    ],
  },
};

/**
 * PragatiFlameButton — Mouse-tracking radial sheen & edge-bloom hover effect
 * inspired by FlameButton, while preserving Pragati's exact button colors.
 */
function PragatiFlameButton({
  children,
  onClick,
  type = "button",
  variant = "primary", // "primary" | "ai" | "outline"
  className = "",
  style = {},
}) {
  const wrapperRef = useRef(null);
  const [mouseX, setMouseX] = useState(null);
  const [width, setWidth] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [displayOpacity, setDisplayOpacity] = useState(0);
  const [ripples, setRipples] = useState([]);
  const targetOpacityRef = useRef(0);

  useEffect(() => {
    const measure = () => {
      if (wrapperRef.current) {
        setWidth(wrapperRef.current.getBoundingClientRect().width);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const handleMouseMove = (e) => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    setMouseX(e.clientX - rect.left);
  };

  const safeMouseX = mouseX ?? width / 2;
  const normX = width ? safeMouseX / width : 0.5;
  const isRightSide = normX >= 0.5;
  const edgeProximity = Math.pow(Math.min(1, Math.abs(normX - 0.5) * 2), 1.5);
  const targetOpacity = isHovering ? Math.max(0.25, edgeProximity) : 0;

  useEffect(() => {
    targetOpacityRef.current = targetOpacity;
  }, [targetOpacity]);

  useEffect(() => {
    let rafId;
    const tick = () => {
      setDisplayOpacity((prev) => {
        const target = targetOpacityRef.current;
        const diff = target - prev;
        if (Math.abs(diff) < 0.002) return target;
        return prev + diff * 0.16;
      });
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const edgePercent = isRightSide ? 88 : 12;

  // Palette-matched luminous glow colors (keeping Pragati's button fill intact)
  const glowPalette =
    variant === "ai"
      ? { hot: "247, 244, 213", core: "131, 153, 88", edge: "211, 150, 140" }
      : variant === "outline"
      ? { hot: "247, 244, 213", core: "211, 150, 140", edge: "131, 153, 88" }
      : { hot: "247, 244, 213", core: "32, 183, 169", edge: "131, 153, 88" };

  const baseVariantClass =
    variant === "primary"
      ? "btn-primary"
      : variant === "ai"
      ? "btn-ai"
      : "rounded-full border transition-all hover:-translate-y-0.5";

  const outlineStyle =
    variant === "outline"
      ? {
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--ink)",
          boxShadow: "var(--shadow-soft)",
        }
      : {};

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="relative inline-flex select-none isolate"
    >
      {/* Smooth outer edge-bloom glow */}
      <div
        aria-hidden="true"
        className="absolute pointer-events-none z-0"
        style={{
          inset: "-5px",
          borderRadius: 9999,
          background: `radial-gradient(ellipse 46% 85% at ${edgePercent}% 50%,
            rgba(${glowPalette.hot}, 0.85) 0%,
            rgba(${glowPalette.core}, 0.7) 32%,
            rgba(${glowPalette.edge}, 0.38) 56%,
            transparent 82%)`,
          filter: "blur(7px) saturate(1.25)",
          opacity: displayOpacity,
        }}
      />

      <button
        type={type}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const id = Date.now() + Math.random();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          setRipples((prev) => [...prev, { id, x, y }]);
          window.setTimeout(() => {
            setRipples((prev) => prev.filter((r) => r.id !== id));
          }, 540);
          if (onClick) onClick(e);
        }}
        style={{ ...outlineStyle, ...style }}
        className={`relative z-10 overflow-hidden inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition-transform focus:outline-none ${baseVariantClass} ${className}`}
      >
        {ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden="true"
            className="pragati-tap-ripple z-20"
            style={{ left: r.x, top: r.y }}
          />
        ))}
        {/* Inner moving radial sheen following hover X */}
        <span
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: isHovering ? 1 : 0,
            transition: "opacity 160ms ease-out",
          }}
        >
          <span
            className="absolute rounded-full"
            style={{
              width: 112,
              height: 112,
              left: safeMouseX - 56,
              top: "50%",
              transform: "translateY(-50%)",
              background: `radial-gradient(50% 50% at 50% 50%, rgba(${glowPalette.hot}, 0.42) 5%, rgba(${glowPalette.core}, 0.28) 38%, rgba(${glowPalette.edge}, 0) 88%)`,
            }}
          />
          <span
            className="absolute rounded-full"
            style={{
              width: 170,
              height: 86,
              left: safeMouseX - 85,
              top: "50%",
              transform: "translateY(-50%)",
              filter: "blur(6px)",
              background: `radial-gradient(45% 45% at 50% 50%, rgba(255, 255, 245, 0.34) 18%, rgba(${glowPalette.hot}, 0.14) 55%, rgba(255, 255, 255, 0) 100%)`,
            }}
          />
        </span>

        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {children}
        </span>
      </button>
    </div>
  );
}

/**
 * PragatiSpotlightCard — Cursor-tracking radial spotlight glow card
 * matched to Pragati's Light & Dark themes (used across About Us, Resume, Jobs, Contact).
 */
function PragatiSpotlightCard({
  children,
  className = "",
  variant = "card", // "card" | "ai"
  as: Tag = "div",
  ...rest
}) {
  const cardRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const baseCls =
    variant === "ai"
      ? "pragati-ai-panel pragati-card-hover"
      : "pragati-card pragati-card-hover";

  return (
    <Tag
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden ${baseCls} ${className}`}
      {...rest}
    >
      {/* Dynamic cursor-tracking spotlight aura matched to Pragati palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background:
            variant === "ai"
              ? `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, rgba(32, 183, 169, 0.22), rgba(211, 150, 140, 0.14) 42%, transparent 74%)`
              : `radial-gradient(300px circle at ${pos.x}px ${pos.y}px, rgba(131, 153, 88, 0.22), rgba(16, 86, 102, 0.12) 45%, transparent 75%)`,
        }}
      />
      {/* Subtle luminous edge highlight following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          boxShadow: "inset 0 0 0 1px rgba(131, 153, 88, 0.35)",
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </Tag>
  );
}

/**
 * PragatiTubesCursor — Compact, sleek, glowing multi-ribbon tubes trail
 * that follows cursor movements in Pragati's theme palette.
 * Transparent overlay (never covers page content) and respects reduced motion.
 */
function PragatiTubesCursor({ darkMode = false }) {
  const canvasRef = useRef(null);
  const darkModeRef = useRef(darkMode);

  useEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(pointer: coarse)").matches;
    if (prefersReduced || isCoarse) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const pointer = { x: width * 0.5, y: height * 0.5, active: false };
    const RIBBON_COUNT = 3;
    const POINTS = 15; // Compact, sleek tail

    const ribbons = Array.from({ length: RIBBON_COUNT }, (_, idx) => ({
      offsetAngle: (idx * Math.PI * 2) / RIBBON_COUNT,
      radius: 3.5 + idx * 1.4, // Small, refined tube spread
      ease: 0.24 - idx * 0.035,
      points: Array.from({ length: POINTS }, () => ({ x: pointer.x, y: pointer.y })),
    }));

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const clickRings = [];
    const onPointerDown = (e) => {
      clickRings.push({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        alpha: 0.72,
      });
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    let rafId;
    let time = 0;

    const render = () => {
      time += 0.065;
      ctx.clearRect(0, 0, width, height);

      const lightColors = ["#105666", "#839958", "#D3968C"];
      const darkColors = ["#20B7A9", "#839958", "#D3968C"];
      const colors = darkModeRef.current ? darkColors : lightColors;

      if (pointer.active) {
        ribbons.forEach((ribbon, rIdx) => {
          const targetX = pointer.x + Math.cos(time + ribbon.offsetAngle) * ribbon.radius;
          const targetY = pointer.y + Math.sin(time + ribbon.offsetAngle) * ribbon.radius;

          const head = ribbon.points[0];
          head.x += (targetX - head.x) * ribbon.ease;
          head.y += (targetY - head.y) * ribbon.ease;

          for (let i = 1; i < ribbon.points.length; i++) {
            const prev = ribbon.points[i - 1];
            const curr = ribbon.points[i];
            curr.x += (prev.x - curr.x) * 0.42;
            curr.y += (prev.y - curr.y) * 0.42;
          }

          ctx.save();
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          for (let i = 0; i < ribbon.points.length - 1; i++) {
            const p0 = ribbon.points[i];
            const p1 = ribbon.points[i + 1];
            const t = 1 - i / (ribbon.points.length - 1);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = colors[rIdx % colors.length];
            ctx.globalAlpha = t * 0.62;
            ctx.lineWidth = Math.max(0.9, t * 4.2); // Compact slender tube width
            ctx.shadowColor = colors[rIdx % colors.length];
            ctx.shadowBlur = 7;
            ctx.stroke();

            // Thin luminous tubular core
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = "#F7F4D5";
            ctx.globalAlpha = t * 0.45;
            ctx.lineWidth = Math.max(0.4, t * 1.4);
            ctx.shadowBlur = 0;
            ctx.stroke();
          }

          ctx.restore();
        });
      }

      // Draw tactile expanding tap/click rings matched to Pragati theme
      for (let i = clickRings.length - 1; i >= 0; i--) {
        const ring = clickRings[i];
        ring.radius += 2.2;
        ring.alpha *= 0.91;
        if (ring.alpha < 0.02) {
          clickRings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = darkModeRef.current ? "#839958" : "#105666";
        ctx.globalAlpha = ring.alpha;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = darkModeRef.current ? "#20B7A9" : "#D3968C";
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none"
    />
  );
}

/**
 * Pragati AI Eye Motif — "Pragati sees potential."
 * Calm, editorial animation: iris expands/contracts very slightly, pupil shifts
 * gently looking for opportunities, one soft occasional blink, and teal/gold glow.
 */
function PragatiEyeMotif({ variant = "hero", darkMode = false }) {
  const [paused, setPaused] = useState(false);

  const ink = darkMode ? "#F7F4D5" : "#0A3323";
  const sclera = darkMode ? "#103F2D" : "#FBF9E6";
  const teal = darkMode ? "#839958" : "#105666";
  const blue = darkMode ? "#105666" : "#839958";
  const orchid = "#D3968C";
  const gold = darkMode ? "#D3968C" : "#839958";

  if (variant === "brand") {
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-5 overflow-visible shrink-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 44 26" className="w-full h-full overflow-visible">
          <g className="pragati-eye-lid">
            <path
              d="M3 13 C11 3.5, 33 3.5, 41 13 C33 22.5, 11 22.5, 3 13 Z"
              fill={sclera}
              stroke={teal}
              strokeWidth="1.7"
            />
            <g className="pragati-iris-breathe">
              <circle cx="22" cy="13" r="5.2" fill={blue} stroke={teal} strokeWidth="1.1" />
              <g className="pragati-pupil-shift">
                <circle cx="22" cy="13" r="2.3" fill={ink} />
                <circle cx="23.6" cy="11.5" r="1" fill={gold} />
              </g>
            </g>
          </g>
        </svg>
      </span>
    );
  }

  if (variant === "loader") {
    return (
      <div
        className="relative inline-flex items-center justify-center w-16 h-11 overflow-visible"
        aria-hidden="true"
      >
        <svg viewBox="0 0 72 44" className="w-full h-full overflow-visible">
          <defs>
            <radialGradient id="pragatiLoaderGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={teal} stopOpacity="0.45" />
              <stop offset="55%" stopColor={gold} stopOpacity="0.22" />
              <stop offset="100%" stopColor={teal} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle
            cx="36"
            cy="22"
            r="22"
            fill="url(#pragatiLoaderGlow)"
            className="pragati-loader-glow"
          />
          <g className="pragati-loader-lid">
            <path
              d="M6 22 C18 6, 54 6, 66 22 C54 38, 18 38, 6 22 Z"
              fill={sclera}
              stroke={ink}
              strokeWidth="1.6"
            />
            <g className="pragati-loader-pupil">
              <circle cx="36" cy="22" r="8.2" fill={teal} stroke={blue} strokeWidth="1.2" />
              <circle cx="36" cy="22" r="3.8" fill={ink} />
              <circle cx="38.2" cy="19.6" r="1.4" fill={gold} />
            </g>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      onClick={() => setPaused((p) => !p)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setPaused((p) => !p);
        }
      }}
      title={paused ? "Resume subtle eye motion" : "Pause subtle eye motion"}
      aria-label={
        paused
          ? "Pragati AI eye motif (motion paused, click to resume)"
          : "Pragati AI eye motif symbolizing seeing potential (click to pause)"
      }
      className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#20B7A9] rounded-full"
    >
      {/* Subtle teal + gold radial glow */}
      <div
        className={`absolute inset-6 rounded-full pointer-events-none ${
          paused ? "" : "pragati-eye-glow"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(16,86,102,0.2) 0%, rgba(131,153,88,0.16) 46%, rgba(211,150,140,0.08) 64%, rgba(247,244,213,0) 76%)",
        }}
      />

      <svg viewBox="0 0 260 260" className="w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="pragatiIrisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={teal} />
            <stop offset="60%" stopColor={blue} />
            <stop offset="100%" stopColor={orchid} />
          </linearGradient>
        </defs>

        {/* Outer editorial orbit */}
        <circle
          cx="130"
          cy="130"
          r="106"
          stroke={teal}
          strokeOpacity="0.38"
          strokeWidth="1.1"
          strokeDasharray="3 7"
          className={paused ? "" : "pragati-ring-spin"}
        />

        {/* Interconnected AI thread (Talent <-> Opportunity) */}
        <path
          d="M 32 154 C 68 94, 110 92, 130 130 C 150 168, 192 164, 228 106"
          stroke={blue}
          strokeOpacity="0.34"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="32" cy="154" r="3.8" fill={teal} />
        <circle cx="228" cy="106" r="3.8" fill={orchid} />

        {/* Subtle inner ring */}
        <circle cx="130" cy="130" r="74" stroke={ink} strokeOpacity="0.12" strokeWidth="1" />

        {/* Gold & teal editorial rays */}
        <g stroke={gold} strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.85">
          <line x1="130" y1="82" x2="130" y2="70" />
          <line x1="106" y1="88" x2="100" y2="78" stroke={teal} />
          <line x1="154" y1="88" x2="160" y2="78" stroke={orchid} />
          <line x1="130" y1="178" x2="130" y2="188" stroke={teal} />
        </g>

        {/* Eye aperture with occasional soft blink */}
        <g className={paused ? "" : "pragati-eye-lid"}>
          <path
            d="M 64 130 C 88 92, 172 92, 196 130 C 172 168, 88 168, 64 130 Z"
            fill={sclera}
            stroke={ink}
            strokeWidth="1.9"
          />

          <path
            d="M 76 130 C 96 102, 164 102, 184 130"
            stroke={teal}
            strokeOpacity="0.4"
            strokeWidth="1.1"
            fill="none"
          />

          {/* Iris gently expands & contracts */}
          <g className={paused ? "" : "pragati-iris-breathe"}>
            <circle
              cx="130"
              cy="130"
              r="22"
              fill="url(#pragatiIrisGrad)"
              stroke={ink}
              strokeWidth="1.3"
            />
            <circle
              cx="130"
              cy="130"
              r="16"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="2 3"
            />

            {/* Pupil shifts subtly as if looking for opportunities */}
            <g className={paused ? "" : "pragati-pupil-shift"}>
              <circle cx="130" cy="130" r="10.5" fill={ink} stroke={gold} strokeWidth="1.4" />
              <circle cx="135.5" cy="124.2" r="3" fill="#FFFFFF" />
              <circle cx="124.5" cy="135.2" r="1.4" fill={gold} />
            </g>
          </g>
        </g>

        <circle cx="59" cy="130" r="2.4" fill={teal} />
        <circle cx="201" cy="130" r="2.4" fill={gold} />
      </svg>

      <span
        className="text-[11px] font-semibold tracking-[0.16em] uppercase absolute bottom-0"
        style={{ color: "var(--muted)" }}
      >
        {paused ? "Motion paused" : "Pragati sees potential"}
      </span>
    </div>
  );
}

/**
 * Short, continuous loading screen (~1.5s) in the Pragati Warm Canvas palette.
 */
function PragatiLoader({ isExiting, onSkip, darkMode }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Pragati"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-opacity duration-500 ease-out ${
        isExiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}
    >
      <div className="flex flex-col items-center text-center max-w-xs w-full">
        <div className="mb-3 pragati-fade-up">
          <PragatiEyeMotif variant="loader" darkMode={darkMode} />
        </div>

        <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-[0.06em] pragati-fade-up">
          PRAGATI
        </h1>

        <div className="mt-5 flex items-center justify-center gap-2.5 w-36" aria-hidden="true">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--teal)" }} />
          <span
            className="h-[2px] flex-1 rounded-full pragati-line-expand"
            style={{ background: "var(--gradient-primary)" }}
          />
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--gold)" }} />
        </div>

        <p
          className="mt-4 text-xs font-medium tracking-wide pragati-fade-up-1"
          style={{ color: "var(--text)" }}
        >
          Illuminate your path. Grow with intelligence.
        </p>
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="absolute bottom-8 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer transition-opacity hover:opacity-100 opacity-60"
        style={{ color: "var(--ink)" }}
      >
        Enter
      </button>
    </div>
  );
}

/**
 * Unified Pragati AuthSlider Modal
 * - Desktop: 900x580 split-screen sliding card (Sign In <-> Create Account)
 * - Mobile: clean stacked card
 * - Talent | Employer pill toggle on both forms (Employer reveals Company Name on Sign Up)
 * - Career-focused social row (Google, LinkedIn, GitHub) + Email / Phone toggle
 */
function AuthSocialRow() {
  return (
    <div className="flex items-center justify-center gap-2.5">
      <a
        href="https://accounts.google.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Continue with Google"
        title="Open Google Sign In"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#0A3323]/20 bg-white transition hover:scale-105 cursor-pointer"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.58-5.15 3.58-8.84z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.87-3.01c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.1z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.31 0 3.25 2.69 1.27 6.62l4 3.1c.95-2.85 3.6-4.97 6.73-4.97z"
          />
        </svg>
      </a>

      <a
        href="https://mail.google.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open Gmail"
        title="Open Gmail"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EA4335]/30 bg-white text-[#EA4335] transition hover:scale-105 cursor-pointer"
      >
        <Mail className="h-4 w-4" />
      </a>

      <a
        href="https://www.linkedin.com/login"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Continue with LinkedIn"
        title="Open LinkedIn Login"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#0077B5] bg-[#0077B5] text-white transition hover:scale-105 cursor-pointer"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C21.65 8.65 22 11.3 22 14.7V21h-4v-5.6c0-1.34-.03-3.06-1.87-3.06-1.87 0-2.16 1.46-2.16 2.96V21h-4V9z" />
        </svg>
      </a>

      <a
        href="https://github.com/login"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Continue with GitHub"
        title="Open GitHub Login"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#0A3323]/20 bg-white text-[#0A3323] transition hover:scale-105 cursor-pointer"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.07.78 2.15v3.19c0 .31.21.67.8.56A11.52 11.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
        </svg>
      </a>
    </div>
  );
}

function AuthRoleToggle({ role, setRole }) {
  return (
    <div
      className="inline-flex items-center p-1 rounded-full border"
      style={{ backgroundColor: "var(--mint)", borderColor: "var(--border)" }}
    >
      <button
        type="button"
        onClick={() => setRole("talent")}
        className={`inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-bold transition-all active:scale-95 cursor-pointer ${
          role === "talent" ? "btn-primary" : "opacity-75 hover:opacity-100"
        }`}
        style={role === "talent" ? undefined : { color: "var(--ink)" }}
      >
        <User className="w-3.5 h-3.5" />
        <span>Talent</span>
      </button>
      <button
        type="button"
        onClick={() => setRole("employer")}
        className={`inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-bold transition-all active:scale-95 cursor-pointer ${
          role === "employer" ? "btn-ai" : "opacity-75 hover:opacity-100"
        }`}
        style={role === "employer" ? undefined : { color: "var(--ink)" }}
      >
        <Briefcase className="w-3.5 h-3.5" />
        <span>Employer</span>
      </button>
    </div>
  );
}

function AuthPasswordInput({ value, onChange, placeholder = "Password" }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative w-full">
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="w-full rounded-lg border px-4 py-2.5 pr-11 text-sm outline-none focus:ring-2 focus:ring-[#105666]/50"
        style={{
          backgroundColor: "var(--surface-alt)",
          borderColor: "var(--border)",
          color: "var(--ink)",
        }}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#D3968C] hover:opacity-80 transition-opacity cursor-pointer"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

function AuthSliderModal({ isOpen, initialRole, initialMode = "signin", onClose, onComplete }) {
  const normalizeRole = (r) =>
    r === "recruiter" || r === "employer" ? "employer" : "talent";

  const [isSignUp, setIsSignUp] = useState(initialMode === "signup");
  const [role, setRole] = useState(normalizeRole(initialRole));
  const [authMethod, setAuthMethod] = useState("email"); // "email" | "phone"
  const [signIn, setSignIn] = useState({ email: "", phone: "", password: "" });
  const [signUp, setSignUp] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [resetNote, setResetNote] = useState("");
  const [completedUser, setCompletedUser] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setIsSignUp(initialMode === "signup");
      setRole(normalizeRole(initialRole));
      setAuthMethod("email");
      setError("");
      setResetNote("");
      setCompletedUser(null);
    }
  }, [isOpen, initialRole, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const inputCls =
    "w-full rounded-lg border px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#105666]/50";
  const inputStyle = {
    backgroundColor: "var(--surface-alt)",
    borderColor: "var(--border)",
    color: "var(--ink)",
  };
  const solidBtn =
    "whitespace-nowrap rounded-lg bg-[#0A3323] px-10 py-2.5 text-sm font-bold uppercase tracking-wider text-[#F7F4D5] transition hover:bg-[#105666] cursor-pointer";
  const ghostBtn =
    "whitespace-nowrap rounded-lg border-2 border-[#F7F4D5] bg-transparent px-10 py-2.5 text-sm font-bold uppercase tracking-wider text-[#F7F4D5] transition hover:bg-[#F7F4D5] hover:text-[#0A3323] cursor-pointer";

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setResetNote("");
    const contact = authMethod === "email" ? signIn.email.trim() : signIn.phone.trim();
    if (authMethod === "email" && (!contact || !contact.includes("@"))) {
      setError("Please enter a valid email address.");
      return;
    }
    if (authMethod === "phone" && contact.replace(/\D/g, "").length < 8) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!signIn.password.trim()) {
      setError("Please enter your password.");
      return;
    }
    setError("");
    const derived =
      authMethod === "email"
        ? contact.split("@")[0].replace(/^./, (c) => c.toUpperCase())
        : role === "employer"
        ? "Employer"
        : "Talent";
    // Connect to your MERN POST /api/auth/login endpoint when deploying
    const user = { name: derived, email: contact, role, mode: "signin" };
    setCompletedUser(user);
    if (onComplete) onComplete(user);
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setResetNote("");
    if (!signUp.name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (role === "employer" && !signUp.company.trim()) {
      setError("Please enter your company name.");
      return;
    }
    const contact = authMethod === "email" ? signUp.email.trim() : signUp.phone.trim();
    if (authMethod === "email" && (!contact || !contact.includes("@"))) {
      setError("Please enter a valid email address.");
      return;
    }
    if (authMethod === "phone" && contact.replace(/\D/g, "").length < 8) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!signUp.password.trim()) {
      setError("Please create a password.");
      return;
    }
    setError("");
    // Connect to your MERN POST /api/auth/register endpoint when deploying
    const user = {
      name: signUp.name.trim(),
      company: signUp.company.trim(),
      email: contact,
      role,
      mode: "signup",
    };
    setCompletedUser(user);
    if (onComplete) onComplete(user);
  };

  const renderMethodSwitch = () => (
    <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: "var(--muted)" }}>
      <button
        type="button"
        onClick={() => {
          setAuthMethod("email");
          setError("");
        }}
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full cursor-pointer transition-colors ${
          authMethod === "email" ? "bg-[#0A3323]/12 text-[#0A3323]" : "hover:text-[#0A3323]"
        }`}
      >
        <Mail className="w-3 h-3" />
        <span>Email</span>
      </button>
      <span>/</span>
      <button
        type="button"
        onClick={() => {
          setAuthMethod("phone");
          setError("");
        }}
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full cursor-pointer transition-colors ${
          authMethod === "phone" ? "bg-[#0A3323]/12 text-[#0A3323]" : "hover:text-[#0A3323]"
        }`}
      >
        <Phone className="w-3 h-3" />
        <span>Phone</span>
      </button>
    </div>
  );

  const renderSignInForm = (formClass) => (
    <form onSubmit={handleSignInSubmit} className={formClass}>
      <h2 className="whitespace-nowrap text-3xl sm:text-4xl font-bold leading-tight" style={{ color: "var(--ink)" }}>
        Sign In
      </h2>
      <AuthRoleToggle role={role} setRole={setRole} />
      <AuthSocialRow />
      <div className="flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
        <span>or use</span>
        {renderMethodSwitch()}
      </div>

      {authMethod === "email" ? (
        <input
          type="email"
          placeholder={role === "employer" ? "Work Email" : "Email"}
          value={signIn.email}
          onChange={(e) => setSignIn({ ...signIn, email: e.target.value })}
          required
          className={inputCls} style={inputStyle}
        />
      ) : (
        <input
          type="tel"
          placeholder="Phone Number (+91 98765 43210)"
          value={signIn.phone}
          onChange={(e) => setSignIn({ ...signIn, phone: e.target.value })}
          required
          className={inputCls} style={inputStyle}
        />
      )}

      <AuthPasswordInput
        value={signIn.password}
        onChange={(e) => setSignIn({ ...signIn, password: e.target.value })}
      />

      <button
        type="button"
        onClick={() =>
          setResetNote("Enter your email or phone above—we'll send a reset link once connected to your backend.")
        }
        className="text-sm hover:underline cursor-pointer" style={{ color: "var(--teal)" }}
      >
        Forgot your password?
      </button>

      {resetNote && <p className="text-xs text-[#105666] leading-snug">{resetNote}</p>}
      {error && !isSignUp && <p className="text-xs font-bold text-[#9E2A2B]">{error}</p>}

      <PragatiFlameButton type="submit" variant={role === "employer" ? "ai" : "primary"} className="px-9 py-2.5 text-sm font-bold uppercase tracking-wider">
        Sign In as {role === "employer" ? "Employer" : "Talent"}
      </PragatiFlameButton>
    </form>
  );

  const renderSignUpForm = (formClass) => (
    <form onSubmit={handleSignUpSubmit} className={formClass}>
      <h2 className="whitespace-nowrap text-3xl sm:text-4xl font-bold leading-tight" style={{ color: "var(--ink)" }}>
        Create Account
      </h2>
      <AuthRoleToggle role={role} setRole={setRole} />
      <AuthSocialRow />
      <div className="flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
        <span>or register with</span>
        {renderMethodSwitch()}
      </div>

      <input
        type="text"
        placeholder="Full Name"
        value={signUp.name}
        onChange={(e) => setSignUp({ ...signUp, name: e.target.value })}
        required
        className={inputCls} style={inputStyle}
      />

      {role === "employer" && (
        <input
          type="text"
          placeholder="Company Name"
          value={signUp.company}
          onChange={(e) => setSignUp({ ...signUp, company: e.target.value })}
          required
          className={inputCls} style={inputStyle}
        />
      )}

      {authMethod === "email" ? (
        <input
          type="email"
          placeholder={role === "employer" ? "Work Email" : "Email"}
          value={signUp.email}
          onChange={(e) => setSignUp({ ...signUp, email: e.target.value })}
          required
          className={inputCls} style={inputStyle}
        />
      ) : (
        <input
          type="tel"
          placeholder="Phone Number (+91 98765 43210)"
          value={signUp.phone}
          onChange={(e) => setSignUp({ ...signUp, phone: e.target.value })}
          required
          className={inputCls} style={inputStyle}
        />
      )}

      <AuthPasswordInput
        value={signUp.password}
        onChange={(e) => setSignUp({ ...signUp, password: e.target.value })}
        placeholder="Create Password"
      />

      {error && isSignUp && <p className="text-xs font-bold text-[#9E2A2B]">{error}</p>}

      <PragatiFlameButton type="submit" variant={role === "employer" ? "ai" : "primary"} className="px-9 py-2.5 text-sm font-bold uppercase tracking-wider">
        Sign Up as {role === "employer" ? "Employer" : "Talent"}
      </PragatiFlameButton>
    </form>
  );

  const deskForm = "flex h-full flex-col items-center justify-center gap-3 px-9 text-center";
  const mobForm = "flex flex-col items-center gap-3 px-6 py-8 text-center";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A3323]/45 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pragati Sign In and Sign Up"
    >
      <div
        className="relative w-full max-w-[900px] pragati-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute -top-3 -right-3 z-[120] flex h-9 w-9 items-center justify-center rounded-full border shadow-md transition hover:scale-105 active:scale-95 cursor-pointer" style={{ backgroundColor: "var(--surface)", color: "var(--ink)", borderColor: "var(--border)" }}
        >
          <X className="w-4 h-4" />
        </button>

        {completedUser ? (
          <div className="mx-auto max-w-md rounded-[30px] border p-8 text-center shadow-[0_8px_30px_rgba(10,51,35,0.35)]" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--ink)" }}>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#839958]/25 text-[#0A3323]">
              <Check className="w-6 h-6" />
            </div>
            <h2 className="mt-4 text-3xl font-bold">Welcome to Pragati, {completedUser.name}.</h2>
            <p className="mt-2 text-sm text-[#0A3323]/80">
              You&apos;re signed {completedUser.mode === "signup" ? "up" : "in"} as{" "}
              <strong className="capitalize">{completedUser.role}</strong> ({completedUser.email}).
            </p>
            <button type="button" onClick={onClose} className={`mt-6 ${solidBtn}`}>
              Continue to Pragati
            </button>
          </div>
        ) : (
          <>
            {/* Mobile: single stacked card */}
            <div className="mx-auto w-full max-w-md overflow-hidden rounded-[30px] border shadow-[0_8px_30px_rgba(10,51,35,0.35)] md:hidden" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--ink)" }}>
              {isSignUp ? renderSignUpForm(mobForm) : renderSignInForm(mobForm)}
              <div className="bg-gradient-to-r from-[#105666] to-[#0A3323] px-6 py-5 text-center text-[#F7F4D5]">
                <p className="text-base">
                  {isSignUp ? "Already have an account?" : "New here?"}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setError("");
                    }}
                    className="font-bold underline underline-offset-4 cursor-pointer"
                  >
                    {isSignUp ? "Sign In" : "Sign Up"}
                  </button>
                </p>
              </div>
            </div>

            {/* Tablet / Desktop: 900x580 split-screen sliding panel */}
            <div className="relative hidden h-[580px] w-full overflow-hidden rounded-[30px] border shadow-[0_8px_30px_rgba(10,51,35,0.35)] md:block" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--ink)" }}>
              {/* Sign In side */}
              <div
                className={`absolute left-0 top-0 h-full w-1/2 transition-all duration-700 ease-in-out ${
                  isSignUp
                    ? "pointer-events-none z-[1] translate-x-full opacity-0"
                    : "z-[2] opacity-100"
                }`}
              >
                {renderSignInForm(deskForm)}
              </div>

              {/* Sign Up side */}
              <div
                className={`absolute left-0 top-0 h-full w-1/2 transition-all duration-700 ease-in-out ${
                  isSignUp
                    ? "z-[5] translate-x-full opacity-100"
                    : "pointer-events-none z-[1] opacity-0"
                }`}
              >
                {renderSignUpForm(deskForm)}
              </div>

              {/* Curved Dark-Green Sliding Overlay Panel */}
              <div
                className={`absolute left-1/2 top-0 z-[100] h-full w-1/2 overflow-hidden transition-all duration-700 ease-in-out ${
                  isSignUp ? "-translate-x-full rounded-r-[60px]" : "rounded-l-[60px]"
                }`}
              >
                <div
                  className={`relative -left-full h-full w-[200%] bg-gradient-to-r from-[#105666] to-[#0A3323] text-[#F7F4D5] transition-transform duration-700 ease-in-out ${
                    isSignUp ? "translate-x-1/2" : "translate-x-0"
                  }`}
                >
                  <div
                    className={`absolute top-0 flex h-full w-1/2 flex-col items-center justify-center gap-5 px-10 text-center transition-transform duration-700 ease-in-out ${
                      isSignUp ? "translate-x-0" : "-translate-x-[200%]"
                    }`}
                  >
                    <h2 className="text-4xl font-bold leading-tight">Welcome Back!</h2>
                    <p className="text-lg leading-snug text-[#F7F4D5]/90">
                      Already have a Pragati account? Sign in to pick up right where you left off.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(false);
                        setError("");
                      }}
                      className={ghostBtn}
                    >
                      Sign In
                    </button>
                  </div>

                  <div
                    className={`absolute right-0 top-0 flex h-full w-1/2 flex-col items-center justify-center gap-5 px-10 text-center transition-transform duration-700 ease-in-out ${
                      isSignUp ? "translate-x-[200%]" : "translate-x-0"
                    }`}
                  >
                    <h2 className="text-4xl font-bold leading-tight">New to Pragati?</h2>
                    <p className="text-lg leading-snug text-[#F7F4D5]/90">
                      Create your Talent or Employer account and illuminate your next chapter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(true);
                        setError("");
                      }}
                      className={ghostBtn}
                    >
                      Sign Up
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Interactive AI Resume Intelligence View — showcases Pragati's AI scanning sweep,
 * orchid-violet gradient accents, teal score ring, and skill roadmaps.
 */
function ResumeView({ onOpenSignUp }) {
  const [profileKey, setProfileKey] = useState("mern");
  const [isScanning, setIsScanning] = useState(false);

  const active = RESUME_PROFILES[profileKey];

  const triggerScan = (key) => {
    setProfileKey(key);
    setIsScanning(true);
    window.setTimeout(() => setIsScanning(false), 900);
  };

  return (
    <section id="resume" className="w-[90%] max-w-6xl mx-auto pt-28 pb-20 scroll-mt-24 pragati-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: "var(--lavender)", color: "var(--orchid)" }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Resume Intelligence
          </span>
          <h2 className="mt-3 font-heading text-4xl sm:text-5xl font-bold">
            See your strengths{" "}
            <span className="script-text">clearly.</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {Object.entries(RESUME_PROFILES).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => triggerScan(key)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                profileKey === key ? "btn-ai" : "border"
              }`}
              style={
                profileKey === key
                  ? undefined
                  : {
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      color: "var(--ink)",
                    }
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: AI Resume Scanner Card */}
        <PragatiSpotlightCard variant="ai" className="lg:col-span-5 p-6">
          <div
            className={`pointer-events-none absolute left-0 right-0 h-14 ${
              isScanning ? "opacity-95" : "opacity-60"
            } pragati-scan-beam`}
            style={{
              background:
                "linear-gradient(180deg, rgba(170,67,166,0) 0%, rgba(32,183,169,0.22) 50%, rgba(170,67,166,0) 100%)",
            }}
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" style={{ color: "var(--orchid)" }} />
              <span className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
                {isScanning ? "Scanning Resume…" : "AI Readiness Score"}
              </span>
            </div>
            <ScanLine className="w-4 h-4" style={{ color: "var(--teal)" }} />
          </div>

          <div className="mt-6 flex items-center gap-5">
            <div
              className="w-20 h-20 rounded-full flex flex-col items-center justify-center shrink-0"
              style={{
                border: "4px solid var(--teal)",
                backgroundColor: "var(--surface-alt)",
              }}
            >
              <span className="font-heading text-2xl font-bold">{active.score}</span>
              <span className="text-[10px] font-semibold" style={{ color: "var(--muted)" }}>
                / 100
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text)" }}>
              {active.summary}
            </p>
          </div>

          <div className="mt-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>
              Detected Strengths
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {active.strengths.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: "var(--mint)", color: "var(--ink)" }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>
              Suggested Skill Additions
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {active.gaps.map((g) => (
                <span
                  key={g}
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: "var(--lavender)", color: "var(--orchid)" }}
                >
                  + {g}
                </span>
              ))}
            </div>
          </div>
        </PragatiSpotlightCard>

        {/* Right: Personalized Learning Roadmap */}
        <PragatiSpotlightCard className="lg:col-span-7 p-6 sm:p-8">
          <div>
            <span
              className="text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: "var(--teal)" }}
            >
              Personalized Roadmap
            </span>
            <h3 className="mt-2 font-heading text-2xl sm:text-3xl font-bold">
              Close skill gaps with focused milestones.
            </h3>
            <p className="mt-2 text-sm" style={{ color: "var(--text)" }}>
              Pragati maps your current resume against target roles and tracks readiness step by step.
            </p>

            <div className="mt-7 space-y-5">
              {active.roadmap.map((step) => (
                <div key={step.skill}>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="font-semibold">{step.skill}</span>
                    <span className="font-semibold" style={{ color: "var(--teal)" }}>
                      {step.progress}%
                    </span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: "var(--surface-alt)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${step.progress}%`,
                        background: "var(--gradient-primary)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t flex flex-wrap items-center justify-between gap-4" style={{ borderColor: "var(--border)" }}>
            <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Upload your PDF resume after creating a free candidate account.
            </span>
            <PragatiFlameButton
              variant="ai"
              onClick={() => onOpenSignUp("talent")}
              className="px-5 py-2.5 text-sm font-bold"
            >
              <span>Analyze My Resume</span>
              <ArrowUpRight className="w-4 h-4" />
            </PragatiFlameButton>
          </div>
        </PragatiSpotlightCard>
      </div>
    </section>
  );
}

/**
 * Interactive Job Discovery View — Ivory 24px cards, mint/lavender skill pills,
 * teal match indicators, and live search synced from the Hero search bar.
 */
function JobsView({ searchQuery, setSearchQuery, onOpenSignUp }) {
  const [savedIds, setSavedIds] = useState({});

  const filteredJobs = SAMPLE_JOBS.filter((job) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const toggleSave = (id) => {
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="jobs" className="w-[90%] max-w-6xl mx-auto pt-28 pb-20 scroll-mt-24 pragati-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: "var(--mint)", color: "var(--ink)" }}
          >
            Curated Opportunities
          </span>
          <h2 className="mt-3 font-heading text-4xl sm:text-5xl font-bold">
            Roles matched to your{" "}
            <span className="script-text">potential.</span>
          </h2>
        </div>

        {/* Mint-tinted rounded search bar */}
        <div
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-[18px] border w-full sm:w-80"
          style={{
            backgroundColor: "var(--mint)",
            borderColor: "rgba(32, 183, 169, 0.25)",
          }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: "var(--ink)" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by role, React, remote…"
            className="w-full bg-transparent text-sm font-medium focus:outline-none"
            style={{ color: "var(--ink)" }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="mt-8 pragati-card p-10 text-center">
          <p className="font-heading text-2xl font-bold">No matching roles yet.</p>
          <p className="mt-2 text-sm" style={{ color: "var(--text)" }}>
            Try another keyword like React, MERN, Design, or Python.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-4 btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
          >
            Show all roles
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => {
            const isSaved = Boolean(savedIds[job.id]);
            return (
              <PragatiSpotlightCard
                as="article"
                key={job.id}
                className="p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold" style={{ color: "var(--blue)" }}>
                        {job.company} · {job.type}
                      </span>
                      <h3 className="mt-1 font-heading text-xl font-bold leading-snug">
                        {job.title}
                      </h3>
                    </div>

                    {/* Score Indicator: Teal ring + Navy score */}
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                      style={{
                        border: "2.5px solid var(--teal)",
                        backgroundColor: "var(--surface-alt)",
                      }}
                      title="AI Match Score"
                    >
                      {job.match}%
                    </div>
                  </div>

                  <div
                    className="mt-2.5 flex items-center gap-1.5 text-xs font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{job.location}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor:
                            job.tagTone === "mint" ? "var(--mint)" : "var(--lavender)",
                          color: job.tagTone === "mint" ? "var(--ink)" : "var(--orchid)",
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="mt-6 pt-4 border-t flex items-center justify-between"
                  style={{ borderColor: "var(--border)" }}
                >
                  <button
                    type="button"
                    onClick={() => toggleSave(job.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors"
                    style={{ color: isSaved ? "var(--gold)" : "var(--muted)" }}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
                    <span>{isSaved ? "Saved" : "Save role"}</span>
                  </button>

                  <PragatiFlameButton
                    variant="primary"
                    onClick={() => onOpenSignUp("talent")}
                    className="px-4 py-2 text-xs font-bold"
                  >
                    <span>Apply with Pragati</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </PragatiFlameButton>
                </div>
              </PragatiSpotlightCard>
            );
          })}
        </div>
      )}
    </section>
  );
}

/**
 * Editorial About Us View — presents Pragati's four core pillars cleanly.
 */
function AboutView({ onOpenSignUp }) {
  const pillars = [
    {
      num: "01",
      title: "For Candidates",
      accent: "var(--teal)",
      detail:
        "Create profiles, upload resumes, receive AI-powered resume analysis, personalized job recommendations, and career-learning roadmaps.",
    },
    {
      num: "02",
      title: "For Recruiters",
      accent: "var(--blue)",
      detail:
        "Create company profiles, publish openings, discover suitable candidates, analyse applications, and manage recruitment with clarity.",
    },
    {
      num: "03",
      title: "AI-Powered Matching",
      accent: "var(--orchid)",
      detail:
        "Connects candidates and roles through skills, qualifications, experience, and genuine career interests—beyond keyword noise.",
    },
    {
      num: "04",
      title: "Career Development",
      accent: "var(--gold)",
      detail:
        "Identifies skill gaps early and suggests personalized learning paths so every candidate becomes truly career-ready.",
    },
  ];

  return (
    <section id="about" className="w-[90%] max-w-6xl mx-auto pt-28 pb-20 scroll-mt-24 pragati-fade-up">
      <span
        className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
        style={{ backgroundColor: "var(--mint)", color: "var(--ink)" }}
      >
        About Us
      </span>
      <h2 className="mt-4 font-heading text-4xl sm:text-5xl font-bold leading-[1.12] max-w-2xl">
        Your future isn&apos;t a guess. It&apos;s a path you can{" "}
        <span className="script-text">illuminate.</span>
      </h2>
      <p className="mt-4 text-base max-w-xl leading-relaxed" style={{ color: "var(--text)" }}>
        Pragati bridges the gap between talent and opportunity through AI-powered recruitment,
        intelligent job matching, and personalized career development.
      </p>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
        {pillars.map((item) => (
          <PragatiSpotlightCard key={item.num} className="p-6">
            <div>
              <span className="text-xs font-bold tracking-[0.16em]" style={{ color: item.accent }}>
                {item.num}
              </span>
              <h3 className="mt-2 font-heading text-2xl font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text)" }}>
                {item.detail}
              </p>
            </div>
          </PragatiSpotlightCard>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3.5">
        <PragatiFlameButton
          variant="primary"
          onClick={() => onOpenSignUp("talent")}
          className="px-6 py-3 text-sm font-bold"
        >
          <span>Find opportunities</span>
          <ArrowUpRight className="w-4 h-4" />
        </PragatiFlameButton>
        <PragatiFlameButton
          variant="outline"
          onClick={() => onOpenSignUp("employer")}
          className="px-6 py-3 text-sm font-bold"
        >
          <span>Hire talent</span>
          <ArrowUpRight className="w-4 h-4" />
        </PragatiFlameButton>
      </div>
    </section>
  );
}

/**
 * Editorial Contact View — ready to connect to a MERN POST /api/contact endpoint.
 */
function ContactView() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please complete all fields before sending.");
      return;
    }
    setError("");
    setSent(true);
  };

  return (
    <section id="contact" className="w-[90%] max-w-6xl mx-auto pt-28 pb-24 scroll-mt-24 pragati-fade-up">
      <span
        className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
        style={{ backgroundColor: "var(--mint)", color: "var(--ink)" }}
      >
        Contact
      </span>
      <h2 className="mt-4 font-heading text-4xl sm:text-5xl font-bold">
        Start a <span className="script-text">conversation.</span>
      </h2>
      <p className="mt-3 text-sm sm:text-base" style={{ color: "var(--text)" }}>
        Whether you&apos;re hiring thoughtfully or exploring your next role, we&apos;d love to hear
        from you.
      </p>

      {sent ? (
        <PragatiSpotlightCard className="mt-8 max-w-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5" style={{ color: "var(--teal)" }} />
            <span className="font-heading text-2xl font-bold">Note received.</span>
          </div>
          <p className="mt-2 text-sm" style={{ color: "var(--text)" }}>
            Thank you, {name}. We&apos;ll reply to {email} shortly.
          </p>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setName("");
              setEmail("");
              setMessage("");
            }}
            className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] underline underline-offset-4 cursor-pointer"
            style={{ color: "var(--blue)" }}
          >
            Send another message
          </button>
        </PragatiSpotlightCard>
      ) : (
        <PragatiSpotlightCard className="mt-8 max-w-2xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5"
                style={{ color: "var(--muted)" }}
              >
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-[14px] border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#20B7A9]/40"
                style={{
                  backgroundColor: "var(--surface-alt)",
                  borderColor: "var(--border)",
                  color: "var(--ink)",
                }}
              />
            </div>
            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5"
                style={{ color: "var(--muted)" }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-[14px] border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#20B7A9]/40"
                style={{
                  backgroundColor: "var(--surface-alt)",
                  borderColor: "var(--border)",
                  color: "var(--ink)",
                }}
              />
            </div>
          </div>

          <div>
            <label
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5"
              style={{ color: "var(--muted)" }}
            >
              Message
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what you're looking for…"
              className="w-full rounded-[14px] border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#20B7A9]/40 resize-none"
              style={{
                backgroundColor: "var(--surface-alt)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
            />
          </div>

          {error && <p className="text-xs font-medium text-[#C0392B]">{error}</p>}

          <PragatiFlameButton
            type="submit"
            variant="primary"
            className="px-6 py-3 text-sm font-bold"
          >
            <span>Send message</span>
            <ArrowUpRight className="w-4 h-4" />
          </PragatiFlameButton>
          </form>
        </PragatiSpotlightCard>
      )}
    </section>
  );
}

export default function LandingPage({ onNavigate }) {
  const [showLoader, setShowLoader] = useState(true);
  const [isLoaderExiting, setIsLoaderExiting] = useState(false);
  const [activePage, setActivePage] = useState("home");
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signUpOpen, setSignUpOpen] = useState(false);
  const [signUpRole, setSignUpRole] = useState(null);
  const [signUpMode, setSignUpMode] = useState("signin");
  const [signedInUser, setSignedInUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const dismissLoader = useCallback(() => {
    setIsLoaderExiting(true);
    const t = window.setTimeout(() => {
      setShowLoader(false);
      setIsLoaderExiting(false);
    }, 460);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!showLoader) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const delayMs = prefersReduced ? 250 : 1550;
    const timer = window.setTimeout(() => dismissLoader(), delayMs);
    return () => window.clearTimeout(timer);
  }, [showLoader, dismissLoader]);

  const openSignUp = (role = null, mode = "signin") => {
    setSignUpRole(role);
    setSignUpMode(mode);
    setSignUpOpen(true);
    setMobileMenuOpen(false);
  };

  const navigateTo = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    const el = document.getElementById(page);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (page === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sectionIds = ["home", "about", "resume", "jobs", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActivePage(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigateTo("jobs");
  };

  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "About Us" },
    { id: "resume", label: "Resume" },
    { id: "jobs", label: "Jobs" },
    { id: "contact", label: "Contact" },
  ];

  const gradientTextClass = "pragati-gradient-text";

  return (
    <div
      className={`pragati-root min-h-screen w-full flex flex-col relative overflow-x-hidden ${
        darkMode ? "pragati-dark" : ""
      }`}
    >
      <style>{DESIGN_SYSTEM_CSS}</style>

      {/* Global continuously drifting blurred color blobs across EVERY page */}
      <div className="pragati-ambient-layer" aria-hidden="true">
        <div className="gradient-blob blob-one" />
        <div className="gradient-blob blob-two" />
        <div className="gradient-blob blob-three" />
        <div className="gradient-blob blob-four" />
      </div>

      {/* Compact Pragati-themed glowing Tubes Cursor with tap ripple */}
      <PragatiTubesCursor darkMode={darkMode} />

      {/* Short, continuous loading screen */}
      {showLoader && (
        <PragatiLoader
          isExiting={isLoaderExiting}
          onSkip={dismissLoader}
          darkMode={darkMode}
        />
      )}

      {/* Floating Warm Ivory Glassmorphism Capsule Navbar */}
      <header className="fixed top-3 left-1/2 -translate-x-1/2 z-40 w-[90%]">
        <div className="glass-nav min-h-[85px] px-5 sm:px-[40px] py-[18px] text-[20px] flex items-center justify-between gap-4">
          {/* Bold PRAGATI Logo + small eye symbol */}
          <button
            type="button"
            onClick={() => navigateTo("home")}
            className="inline-flex items-center gap-2.5 cursor-pointer focus:outline-none shrink-0"
          >
            <PragatiEyeMotif variant="brand" darkMode={darkMode} />
            <span className="font-heading text-xl sm:text-2xl font-bold tracking-[0.04em]">
              PRAGATI
            </span>
          </button>

          {/* Bold Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`px-4 py-1.5 rounded-full text-[20px] leading-none font-bold transition-all cursor-pointer ${
                    isActive ? "nav-pill-active" : "hover:text-[#20B7A9]"
                  }`}
                  style={isActive ? undefined : { color: "var(--ink)" }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Theme Toggle + Primary Sign Up */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Light mode" : "Midnight dark mode"}
              className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <PragatiFlameButton
              variant="primary"
              onClick={() => openSignUp(null)}
              className="px-6 py-2.5 text-[20px] leading-none font-bold whitespace-nowrap"
            >
              <span>{signedInUser ? signedInUser.name.split(" ")[0] : "Sign In"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </PragatiFlameButton>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: "var(--ink)" }}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Floating Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 glass-nav p-5 space-y-2 pragati-fade-up">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`block w-full text-left px-4 py-2.5 rounded-full text-sm font-bold cursor-pointer ${
                    isActive ? "nav-pill-active" : ""
                  }`}
                  style={isActive ? undefined : { color: "var(--ink)" }}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => openSignUp(null)}
              className="w-full mt-2 btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold cursor-pointer"
            >
              <span>Sign In</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area — unified smooth-scroll experience across all 5 sections */}
      <main className="relative z-10 flex-1 flex flex-col">
            <section
              id="home"
              className="pragati-hero w-full min-h-[100dvh] flex flex-col justify-between pt-[124px] pb-6"
            >
              <div className="w-[90%] mx-auto relative z-10 flex-1 flex items-center">
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
                  {/* Left Editorial Copy — aligned cleanly to the left edge with the 90% navbar */}
                  <div className="lg:col-span-8 flex flex-col items-start text-left">
                    <div
                      className="inline-flex items-center gap-2.5 min-h-[54px] px-6 py-2.5 rounded-full text-base sm:text-lg lg:text-[20px] font-bold tracking-wide pragati-fade-up"
                      style={{ backgroundColor: "var(--mint)", color: "var(--ink)" }}
                    >
                      <Sparkles className="w-5 h-5 text-[#DF269C] shrink-0" />
                      <span>Pragati • Editorial Precision &amp; Guided Career Growth</span>
                    </div>

                    <h1 className="mt-4 font-cinzel text-4xl sm:text-5xl lg:text-[60px] font-semibold leading-[1.12] tracking-tight pragati-fade-up-1">
                      Illuminate Your Path with
                      <span className={`${gradientTextClass} font-celestia text-4xl sm:text-5xl lg:text-[54px] block mt-1`}>
                        Intelligent Clarity
                      </span>
                    </h1>

                    <p
                      className="mt-3 text-base sm:text-lg leading-relaxed max-w-xl pragati-fade-up-1"
                      style={{ color: "var(--text)" }}
                    >
                      Find the opportunities. Discover your strengths. Build your future.
                    </p>

                    {/* Mint-tinted rounded search bar */}
                    <form
                      onSubmit={handleHeroSearch}
                      className="mt-5 w-full max-w-lg flex items-center gap-2 p-1.5 rounded-[16px] border pragati-fade-up-2"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        boxShadow: "var(--shadow-soft)",
                      }}
                    >
                      <div
                        className="flex-1 flex items-center gap-2.5 px-3.5 py-2 rounded-[11px]"
                        style={{ backgroundColor: "var(--mint)" }}
                      >
                        <Search className="w-4 h-4 shrink-0" style={{ color: "var(--ink)" }} />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search roles, skills, or companies…"
                          className="w-full bg-transparent text-sm sm:text-base font-medium focus:outline-none"
                          style={{ color: "var(--ink)" }}
                        />
                      </div>
                      <PragatiFlameButton
                        type="submit"
                        variant="primary"
                        className="px-5 py-2 text-sm sm:text-base font-bold shrink-0"
                      >
                        Explore Jobs
                      </PragatiFlameButton>
                    </form>

                    {/* Strategic Gradient CTAs */}
                    <div className="mt-4 flex flex-wrap items-center gap-3.5 pragati-fade-up-2">
                      <PragatiFlameButton
                        variant="ai"
                        onClick={() => navigateTo("resume")}
                        className="px-6 py-2.5 text-sm sm:text-base font-bold group"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Analyze Resume</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </PragatiFlameButton>

                      <PragatiFlameButton
                        variant="outline"
                        onClick={() => openSignUp("employer", "signup")}
                        className="px-6 py-2.5 text-sm sm:text-base font-bold"
                      >
                        <span>Hire talent</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </PragatiFlameButton>
                    </div>

                    {signedInUser && (
                      <div
                        className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: "var(--mint)", color: "var(--ink)" }}
                      >
                        <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--teal)" }} />
                        <span>
                          Signed in as{" "}
                          <strong className="capitalize">{signedInUser.role}</strong> (
                          {signedInUser.email})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right Editorial Visual: Open Floating Eye (no box) */}
                  <div className="lg:col-span-4 relative flex flex-col items-center justify-center pragati-fade-up-2">
                    <PragatiEyeMotif variant="hero" darkMode={darkMode} />
                  </div>
                </div>
              </div>

              {/* Smooth scroll-down cue from Home to About Us */}
              <div className="w-[90%] mx-auto pt-4 flex items-center justify-center relative z-10">
                <button
                  type="button"
                  onClick={() => navigateTo("about")}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.16em] opacity-75 hover:opacity-100 transition-all cursor-pointer"
                  style={{ color: "var(--ink)" }}
                >
                  <span>Scroll to About Us</span>
                  <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                </button>
              </div>
            </section>

        {/* About Us */}
        <AboutView onOpenSignUp={openSignUp} />

        {/* AI Resume Intelligence */}
        <ResumeView onOpenSignUp={openSignUp} />

        {/* Curated Jobs */}
        <JobsView
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenSignUp={openSignUp}
        />

        {/* Contact Us */}
        <ContactView />
      </main>

      {/* Unified AuthSlider Modal (Sign In <-> Sign Up with Talent / Employer toggle) */}
      <AuthSliderModal
        isOpen={signUpOpen}
        initialRole={signUpRole}
        initialMode={signUpMode}
        onClose={() => setSignUpOpen(false)}
        onComplete={(user) => setSignedInUser(user)}
      />
    </div>
  );
}