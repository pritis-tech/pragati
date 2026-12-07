/* eslint-disable react-refresh/only-export-components */
import { useEffect } from "react";
export const inputClass =
  "w-full rounded-lg bg-white px-4 py-3 text-base text-[#0A3323] ring-1 ring-[#0A3323]/20 outline-none focus:ring-2 focus:ring-[#105666]";
export const primaryBtn =
  "rounded-lg bg-[#0A3323] px-5 py-2.5 text-sm font-semibold text-[#F7F4D5] transition hover:bg-[#105666] disabled:opacity-50";
export const secondaryBtn =
  "rounded-lg border border-[#0A3323]/30 bg-white px-4 py-2 text-sm font-semibold text-[#0A3323] transition hover:bg-[#F7F4D5] disabled:opacity-50";

export function Card({ children, className = "" }) {
  return <div className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#0A3323]/10 ${className}`}>{children}</div>;
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold text-[#0A3323]">{title}</h1>
        {subtitle && <p className="mt-1 text-base text-[#0A3323]/70">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, hint }) {
  return (
    <Card>
      <p className="text-sm text-[#0A3323]/70">{label}</p>
      <p className="mt-1 text-3xl font-bold text-[#0A3323]">{value}</p>
      {hint && <p className="mt-1 text-xs text-[#0A3323]/60">{hint}</p>}
    </Card>
  );
}

const TONES = {
  good: "bg-[#839958]/25 text-[#0A3323]",
  warn: "bg-[#D3968C]/40 text-[#0A3323]",
  neutral: "bg-[#F7F4D5] text-[#0A3323] ring-1 ring-[#0A3323]/10",
  info: "bg-[#105666]/15 text-[#105666]",
};
export function Chip({ children, tone = "neutral" }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}

export function SampleNote({ children }) {
  return (
    <p className="mb-4 rounded-lg bg-[#105666]/10 px-4 py-2 text-sm text-[#105666]">
      {children || "Showing sample data. Real data will appear once the backend is connected."}
    </p>
  );
}

/* ---------- Running border (theme / safe / flag) ---------- */
const RB_CSS = `
.rb{position:relative;overflow:hidden;--rb:#105666;
  box-shadow:0 1px 2px rgba(10,51,35,.08), inset 0 0 0 1px color-mix(in srgb, var(--rb) 28%, transparent)}
.rb-theme{--rb:#105666}
.rb-safe{--rb:#1f9d55;box-shadow:0 0 14px rgba(31,157,85,.18), inset 0 0 0 1px rgba(31,157,85,.35)}
.rb-flag{--rb:#e5383b;box-shadow:0 0 14px rgba(229,56,59,.2), inset 0 0 0 1px rgba(229,56,59,.4);animation:rb-pulse 2.4s ease-in-out infinite}
.rb-line{position:absolute;pointer-events:none;animation-timing-function:linear;animation-iteration-count:infinite;animation-duration:3.5s;animation-fill-mode:backwards}
.rb-l1{top:0;left:0;width:100%;height:3px;background:linear-gradient(to right,transparent,var(--rb));animation-name:rb1;animation-delay:1.75s}
.rb-l2{top:0;right:0;width:3px;height:100%;background:linear-gradient(to bottom,transparent,var(--rb));animation-name:rb2;animation-delay:0s}
.rb-l3{bottom:0;left:0;width:100%;height:3px;background:linear-gradient(to left,transparent,var(--rb));animation-name:rb3;animation-delay:1.75s}
.rb-l4{top:0;left:0;width:3px;height:100%;background:linear-gradient(to top,transparent,var(--rb));animation-name:rb4;animation-delay:0s}
@keyframes rb1{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
@keyframes rb2{0%{transform:translateY(-100%)}100%{transform:translateY(100%)}}
@keyframes rb3{0%{transform:translateX(100%)}100%{transform:translateX(-100%)}}
@keyframes rb4{0%{transform:translateY(100%)}100%{transform:translateY(-100%)}}
@keyframes rb-pulse{0%,100%{box-shadow:0 0 6px rgba(229,56,59,.12), inset 0 0 0 1px rgba(229,56,59,.4)}50%{box-shadow:0 0 20px rgba(229,56,59,.35), inset 0 0 0 1px rgba(229,56,59,.55)}}
@media (prefers-reduced-motion:reduce){.rb-line{display:none}.rb-flag{animation:none}.rb{box-shadow:inset 0 0 0 2px var(--rb)}}
`;

function useRunningBorderStyles() {
  useEffect(() => {
    if (document.getElementById("rb-styles")) return;
    const el = document.createElement("style");
    el.id = "rb-styles";
    el.textContent = RB_CSS;
    document.head.appendChild(el);
  }, []);
}

// tone: "theme" (green-blue, active listings) | "safe" (green, nothing flagged) | "flag" (red, needs review)
export function RunningBorder({ tone = "theme", className = "", children }) {
  useRunningBorderStyles();
  return (
    <div className={`rb rb-${tone} rounded-2xl bg-white p-5 ${className}`}>
      <span className="rb-line rb-l1" />
      <span className="rb-line rb-l2" />
      <span className="rb-line rb-l3" />
      <span className="rb-line rb-l4" />
      <div className="relative">{children}</div>
    </div>
  );
}
