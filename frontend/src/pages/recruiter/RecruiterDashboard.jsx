import { useState } from "react";
import { NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Building2, Briefcase, FilePlus2, Users, Sparkles,
  MessagesSquare, ClipboardList, BarChart3, Settings, Menu, X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { RecruiterProvider } from "../../context/RecruiterContext";
import LogoutButton from "../../components/recruiter/LogoutButton";

const BASE = "/recruiter/dashboard";
const NAV = [
  { to: BASE, label: "Overview", icon: LayoutDashboard, end: true },
  { to: `${BASE}/company`, label: "Company Profile", icon: Building2 },
  { to: `${BASE}/jobs`, label: "Manage Jobs", icon: Briefcase },
  { to: `${BASE}/post-job`, label: "Post a Job", icon: FilePlus2 },
  { to: `${BASE}/applicants`, label: "Applicants", icon: Users },
  { to: `${BASE}/intelligence`, label: "Candidate Intelligence", icon: Sparkles },
  { to: `${BASE}/screening`, label: "Screening", icon: MessagesSquare },
  { to: `${BASE}/interviews`, label: "Interview Questions", icon: ClipboardList },
  { to: `${BASE}/analytics`, label: "Analytics", icon: BarChart3 },
  { to: `${BASE}/settings`, label: "Settings", icon: Settings },
];

export default function RecruiterDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // Only employers can see the recruiter area
  if (!user || user.role !== "employer") return <Navigate to="/" replace />;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <RecruiterProvider>
      <div className="min-h-screen bg-[#F7F4D5] text-[#0A3323]">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between bg-[#0A3323] px-4 py-3 text-[#F7F4D5] md:hidden">
          <span className="text-lg font-bold">PRAGATI · Recruiter</span>
          <button type="button" aria-label="Open menu" onClick={() => setOpen(true)}>
            <Menu size={24} />
          </button>
        </div>

        {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-gradient-to-b from-[#105666] to-[#0A3323] text-[#F7F4D5] transition-transform duration-300 md:translate-x-0 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-5 py-5">
            <div>
              <p className="text-2xl font-bold tracking-wide">PRAGATI</p>
              <p className="text-xs uppercase tracking-widest text-[#F7F4D5]/70">Recruiter workspace</p>
            </div>
            <button type="button" aria-label="Close menu" className="md:hidden" onClick={() => setOpen(false)}>
              <X size={22} />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition ${
                    isActive ? "bg-[#F7F4D5] font-semibold text-[#0A3323]" : "text-[#F7F4D5]/90 hover:bg-white/10"
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-white/15 p-4">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="mb-3 truncate text-xs text-[#F7F4D5]/70">{user.email}</p>
            <LogoutButton variant="light" onLogout={handleLogout} />
          </div>
        </aside>

        {/* Page content */}
        <main className="px-4 py-6 md:ml-64 md:px-8">
          <Outlet />
        </main>
      </div>
    </RecruiterProvider>
  );
}
