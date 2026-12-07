import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Card, PageHeader, inputClass } from "../../components/recruiter/ui";
import LogoutButton from "../../components/recruiter/LogoutButton";

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 py-2">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5" />
    </label>
  );
}

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [prefs, setPrefs] = useState({ newApplicant: true, weekly: true, flagged: true });
  const set = (k) => (v) => setPrefs({ ...prefs, [k]: v });

  return (
    <div>
      <PageHeader title="Settings" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-xl font-bold">Account</h2>
          <input className={`${inputClass} opacity-70`} value={user.name} disabled />
          <input className={`${inputClass} opacity-70`} value={user.email} disabled />
          <LogoutButton variant="dark" onLogout={() => { logout(); navigate("/"); }} />
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Notifications</h2>
          <Toggle label="New applicant alerts" checked={prefs.newApplicant} onChange={set("newApplicant")} />
          <Toggle label="Weekly hiring summary" checked={prefs.weekly} onChange={set("weekly")} />
          <Toggle label="Candidates needing review" checked={prefs.flagged} onChange={set("flagged")} />
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="text-xl font-bold">How Pragati uses AI</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            <li>Scores use skills and experience only, and you can see how.</li>
            <li>Flags are prompts for a human check. No one is rejected automatically.</li>
            <li>Similarity results mean “similar text found”, not “fraud”.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
