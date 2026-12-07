import { useEffect, useRef, useState } from "react";

/* Animated logout button adapted from the uploaded walking-figure animation
   and styled for Pragati's theme (#F7F4D5 cream, #0A3323 forest green,
   #105666 midnight teal, #839958 moss green, #D3968C dusty rose).
   variant "light" = cream button (for the dark sidebar),
   variant "dark"  = forest-green button (for light cream pages). */

const CSS = `
.logoutButton {
  --figure-duration: 100ms;
  --transform-figure: none;
  --walking-duration: 100ms;
  --transform-arm1: none;
  --transform-wrist1: none;
  --transform-arm2: none;
  --transform-wrist2: none;
  --transform-leg1: none;
  --transform-calf1: none;
  --transform-leg2: none;
  --transform-calf2: none;
  --btn-bg: #0A3323;
  --btn-text: #F7F4D5;
  --btn-doorway: #F7F4D5;
  --btn-door: #D3968C;
  --btn-figure: #839958;
  background: none;
  border: 0;
  color: var(--btn-text);
  cursor: pointer;
  display: block;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  height: 40px;
  outline: none;
  padding: 0 0 0 20px;
  perspective: 100px;
  position: relative;
  text-align: left;
  width: 140px;
  -webkit-tap-highlight-color: transparent;
}
.logoutButton:focus-visible {
  outline: 2px solid var(--btn-door);
  outline-offset: 3px;
  border-radius: 6px;
}
.logoutButton--light {
  --btn-bg: #F7F4D5;
  --btn-text: #0A3323;
  --btn-doorway: #0A3323;
  --btn-door: #D3968C;
  --btn-figure: #105666;
}
.logoutButton--dark {
  --btn-bg: #0A3323;
  --btn-text: #F7F4D5;
  --btn-doorway: #F7F4D5;
  --btn-door: #D3968C;
  --btn-figure: #839958;
}
.logoutButton::before {
  background-color: var(--btn-bg);
  border-radius: 6px;
  content: "";
  display: block;
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  transform: none;
  transition: transform 50ms ease;
  width: 100%;
  z-index: 2;
}
.logoutButton:hover .door {
  transform: rotateY(20deg);
}
.logoutButton:active::before {
  transform: scale(0.96);
}
.logoutButton:active .door {
  transform: rotateY(28deg);
}
.logoutButton.clicked::before {
  transform: none;
}
.logoutButton.clicked .door {
  transform: rotateY(35deg);
}
.logoutButton.door-slammed .door {
  transform: none;
  transition: transform 100ms ease-in 250ms;
}
.logoutButton.falling {
  animation: lg-shake 200ms linear;
}
.logoutButton.falling .bang {
  animation: lg-flash 300ms linear;
}
.logoutButton.falling .figure {
  animation: lg-spin 1000ms infinite linear;
  bottom: -1080px;
  opacity: 0;
  right: 1px;
  transition:
    transform calc(var(--figure-duration) * 1ms) linear,
    bottom calc(var(--figure-duration) * 1ms) cubic-bezier(0.7, 0.1, 1, 1) 100ms,
    opacity calc(var(--figure-duration) * 0.25ms) linear calc(var(--figure-duration) * 0.75ms);
  z-index: 1;
}
.logoutButton .button-text {
  color: var(--btn-text);
  font-weight: 600;
  position: relative;
  z-index: 10;
}
.logoutButton svg {
  display: block;
  position: absolute;
}
.logoutButton .figure {
  bottom: 5px;
  fill: var(--btn-figure);
  right: 18px;
  transform: var(--transform-figure);
  transition: transform calc(var(--figure-duration) * 1ms) cubic-bezier(0.2, 0.1, 0.8, 0.9);
  width: 30px;
  z-index: 4;
}
.logoutButton .door,
.logoutButton .doorway {
  bottom: 4px;
  fill: var(--btn-doorway);
  right: 12px;
  width: 32px;
}
.logoutButton .door {
  transform: rotateY(20deg);
  transform-origin: 100% 50%;
  transform-style: preserve-3d;
  transition: transform 200ms ease;
  z-index: 5;
}
.logoutButton .door path {
  fill: var(--btn-door);
  stroke: var(--btn-door);
  stroke-width: 4;
}
.logoutButton .doorway {
  z-index: 3;
}
.logoutButton .bang {
  opacity: 0;
}
.logoutButton .arm1,
.logoutButton .wrist1,
.logoutButton .arm2,
.logoutButton .wrist2,
.logoutButton .leg1,
.logoutButton .calf1,
.logoutButton .leg2,
.logoutButton .calf2 {
  transition: transform calc(var(--walking-duration) * 1ms) ease-in-out;
}
.logoutButton .arm1 { transform: var(--transform-arm1); transform-origin: 52% 45%; }
.logoutButton .wrist1 { transform: var(--transform-wrist1); transform-origin: 59% 55%; }
.logoutButton .arm2 { transform: var(--transform-arm2); transform-origin: 47% 43%; }
.logoutButton .wrist2 { transform: var(--transform-wrist2); transform-origin: 35% 47%; }
.logoutButton .leg1 { transform: var(--transform-leg1); transform-origin: 47% 64.5%; }
.logoutButton .calf1 { transform: var(--transform-calf1); transform-origin: 55.5% 71.5%; }
.logoutButton .leg2 { transform: var(--transform-leg2); transform-origin: 43% 63%; }
.logoutButton .calf2 { transform: var(--transform-calf2); transform-origin: 41.5% 73%; }

@keyframes lg-spin {
  from { transform: rotate(0deg) scale(0.94); }
  to { transform: rotate(359deg) scale(0.94); }
}
@keyframes lg-shake {
  0% { transform: rotate(-1deg); }
  50% { transform: rotate(2deg); }
  100% { transform: rotate(-1deg); }
}
@keyframes lg-flash {
  0% { opacity: 0.4; }
  100% { opacity: 0; }
}
`;

const STATES = {
  default: {
    "--figure-duration": "100",
    "--transform-figure": "none",
    "--walking-duration": "100",
    "--transform-arm1": "none",
    "--transform-wrist1": "none",
    "--transform-arm2": "none",
    "--transform-wrist2": "none",
    "--transform-leg1": "none",
    "--transform-calf1": "none",
    "--transform-leg2": "none",
    "--transform-calf2": "none",
  },
  hover: {
    "--figure-duration": "100",
    "--transform-figure": "translateX(1.5px)",
    "--walking-duration": "100",
    "--transform-arm1": "rotate(-5deg)",
    "--transform-wrist1": "rotate(-15deg)",
    "--transform-arm2": "rotate(5deg)",
    "--transform-wrist2": "rotate(6deg)",
    "--transform-leg1": "rotate(-10deg)",
    "--transform-calf1": "rotate(5deg)",
    "--transform-leg2": "rotate(20deg)",
    "--transform-calf2": "rotate(-20deg)",
  },
  walking1: {
    "--figure-duration": "300",
    "--transform-figure": "translateX(11px)",
    "--walking-duration": "300",
    "--transform-arm1": "translateX(-4px) translateY(-2px) rotate(120deg)",
    "--transform-wrist1": "rotate(-5deg)",
    "--transform-arm2": "translateX(4px) rotate(-110deg)",
    "--transform-wrist2": "rotate(-5deg)",
    "--transform-leg1": "translateX(-3px) rotate(80deg)",
    "--transform-calf1": "rotate(-30deg)",
    "--transform-leg2": "translateX(4px) rotate(-60deg)",
    "--transform-calf2": "rotate(20deg)",
  },
  walking2: {
    "--figure-duration": "400",
    "--transform-figure": "translateX(17px)",
    "--walking-duration": "300",
    "--transform-arm1": "rotate(60deg)",
    "--transform-wrist1": "rotate(-15deg)",
    "--transform-arm2": "rotate(-45deg)",
    "--transform-wrist2": "rotate(6deg)",
    "--transform-leg1": "rotate(-5deg)",
    "--transform-calf1": "rotate(10deg)",
    "--transform-leg2": "rotate(10deg)",
    "--transform-calf2": "rotate(-20deg)",
  },
  falling1: {
    "--figure-duration": "1600",
    "--walking-duration": "400",
    "--transform-arm1": "rotate(-60deg)",
    "--transform-wrist1": "none",
    "--transform-arm2": "rotate(30deg)",
    "--transform-wrist2": "rotate(120deg)",
    "--transform-leg1": "rotate(-30deg)",
    "--transform-calf1": "rotate(-20deg)",
    "--transform-leg2": "rotate(20deg)",
  },
  falling2: {
    "--walking-duration": "300",
    "--transform-arm1": "rotate(-100deg)",
    "--transform-arm2": "rotate(-60deg)",
    "--transform-wrist2": "rotate(60deg)",
    "--transform-leg1": "rotate(80deg)",
    "--transform-calf1": "rotate(20deg)",
    "--transform-leg2": "rotate(-60deg)",
  },
  falling3: {
    "--walking-duration": "500",
    "--transform-arm1": "rotate(-30deg)",
    "--transform-wrist1": "rotate(40deg)",
    "--transform-arm2": "rotate(50deg)",
    "--transform-wrist2": "none",
    "--transform-leg1": "rotate(-30deg)",
    "--transform-leg2": "rotate(20deg)",
    "--transform-calf2": "none",
  },
};

function useLogoutStyles() {
  useEffect(() => {
    if (document.getElementById("pragati-logout-styles")) return;
    const el = document.createElement("style");
    el.id = "pragati-logout-styles";
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

export default function LogoutButton({ onLogout, variant = "light", label = "Log Out" }) {
  useLogoutStyles();
  const [vars, setVars] = useState(STATES.default);
  const [classes, setClasses] = useState([]);
  const [phase, setPhase] = useState("default");
  const timers = useRef([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const apply = (name) => {
    setPhase(name);
    setVars((v) => ({ ...v, ...STATES[name] }));
  };
  const addClass = (c) => setClasses((l) => (l.includes(c) ? l : [...l, c]));
  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));

  const handleClick = () => {
    if (phase !== "default" && phase !== "hover") return;

    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      onLogout();
      return;
    }

    setClasses(["clicked"]);
    apply("walking1");
    later(300, () => { addClass("door-slammed"); apply("walking2"); });
    later(700, () => { addClass("falling"); apply("falling1"); });
    later(1100, () => apply("falling2"));
    later(1400, () => apply("falling3"));
    later(1700, () => onLogout());
    later(2700, () => { setClasses([]); apply("default"); });
  };

  return (
    <button
      type="button"
      aria-label={label}
      className={`logoutButton logoutButton--${variant} ${classes.join(" ")}`}
      style={vars}
      onMouseEnter={() => phase === "default" && apply("hover")}
      onMouseLeave={() => phase === "hover" && apply("default")}
      onClick={handleClick}
    >
      <svg className="doorway" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M93.4 86.3H58.6c-1.9 0-3.4-1.5-3.4-3.4V17.1c0-1.9 1.5-3.4 3.4-3.4h34.8c1.9 0 3.4 1.5 3.4 3.4v65.8c0 1.9-1.5 3.4-3.4 3.4z" />
        <path className="bang" d="M40.5 43.7L26.6 31.4l-2.5 6.7zM41.9 50.4l-19.5-4-1.4 6.3zM40 57.4l-17.7 3.9 3.9 5.7z" />
      </svg>
      <svg className="figure" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="52.1" cy="32.4" r="6.4" />
        <path d="M50.7 62.8c-1.2 2.5-3.6 5-7.2 4-3.2-.9-4.9-3.5-4-7.8.7-3.4 3.1-13.8 4.1-15.8 1.7-3.4 1.6-4.6 7-3.7 4.3.7 4.6 2.5 4.3 5.4-.4 3.7-2.8 15.1-4.2 17.9z" />
        <g className="arm1">
          <path d="M55.5 56.5l-6-9.5c-1-1.5-.6-3.5.9-4.4 1.5-1 3.7-1.1 4.6.4l6.1 10c1 1.5.3 3.5-1.1 4.4-1.5.9-3.5.5-4.5-.9z" />
          <path className="wrist1" d="M69.4 59.9L58.1 58c-1.7-.3-2.9-1.9-2.6-3.7.3-1.7 1.9-2.9 3.7-2.6l11.4 1.9c1.7.3 2.9 1.9 2.6 3.7-.4 1.7-2 2.9-3.8 2.6z" />
        </g>
        <g className="arm2">
          <path d="M34.2 43.6L45 40.3c1.7-.6 3.5.3 4 2 .6 1.7-.3 4-2 4.5l-10.8 2.8c-1.7.6-3.5-.3-4-2-.6-1.6.3-3.4 2-4z" />
          <path className="wrist2" d="M27.1 56.2L32 45.7c.7-1.6 2.6-2.3 4.2-1.6 1.6.7 2.3 2.6 1.6 4.2L33 58.8c-.7 1.6-2.6 2.3-4.2 1.6-1.7-.7-2.4-2.6-1.7-4.2z" />
        </g>
        <g className="leg1">
          <path d="M52.1 73.2s-7-5.7-7.9-6.5c-.9-.9-1.2-3.5-.1-4.9 1.1-1.4 3.8-1.9 5.2-.9l7.9 7c1.4 1.1 1.7 3.5.7 4.9-1.1 1.4-4.4 1.5-5.8.4z" />
          <path className="calf1" d="M52.6 84.4l-1-12.8c-.1-1.9 1.5-3.6 3.5-3.7 2-.1 3.7 1.4 3.8 3.4l1 12.8c.1 1.9-1.5 3.6-3.5 3.7-2 0-3.7-1.5-3.8-3.4z" />
        </g>
        <g className="leg2">
          <path d="M37.8 72.7s1.3-10.2 1.6-11.4 2.4-2.8 4.1-2.6c1.7.2 3.6 2.3 3.4 4l-1.8 11.1c-.2 1.7-1.7 3.3-3.4 3.1-1.8-.2-4.1-2.4-3.9-4.2z" />
          <path className="calf2" d="M29.5 82.3l9.6-10.9c1.3-1.4 3.6-1.5 5.1-.1 1.5 1.4.4 4.9-.9 6.3l-8.5 9.6c-1.3 1.4-3.6 1.5-5.1.1-1.4-1.3-1.5-3.5-.2-5z" />
        </g>
      </svg>
      <svg className="door" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M93.4 86.3H58.6c-1.9 0-3.4-1.5-3.4-3.4V17.1c0-1.9 1.5-3.4 3.4-3.4h34.8c1.9 0 3.4 1.5 3.4 3.4v65.8c0 1.9-1.5 3.4-3.4 3.4z" />
        <circle cx="66" cy="50" r="3.7" />
      </svg>
      <span className="button-text">{label}</span>
    </button>
  );
}
