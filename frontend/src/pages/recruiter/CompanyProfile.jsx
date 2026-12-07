import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRecruiter } from "../../context/RecruiterContext";
import { Card, Chip, PageHeader, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";

export default function CompanyProfile() {
  const { user } = useAuth();
  const { company, setCompany } = useRecruiter();
  const [form, setForm] = useState(company);
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setSaved(false);
  };

  const save = (e) => {
    e.preventDefault();
    setCompany(form);
    setSaved(true);
  };

  const invite = () => {
    if (!email.includes("@")) return;
    const next = { ...form, invites: [...form.invites, email.trim()] };
    setForm(next);
    setCompany(next);
    setEmail("");
  };

  const requestVerification = () => {
    const next = { ...form, verificationRequested: true };
    setForm(next);
    setCompany(next);
  };

  return (
    <div>
      <PageHeader
        title="Company profile"
        subtitle="Candidates trust verified, complete profiles more."
        action={form.verified ? <Chip tone="good">Verified company</Chip> : form.verificationRequested ? <Chip tone="info">Verification requested</Chip> : <Chip tone="warn">Not verified</Chip>}
      />

      <form onSubmit={save} className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-xl font-bold">Company details</h2>
          <input className={inputClass} placeholder="Company name" required value={form.name} onChange={set("name")} />
          <input className={inputClass} placeholder="Website" value={form.website} onChange={set("website")} />
          <input className={inputClass} placeholder="Industry" value={form.industry} onChange={set("industry")} />
          <select className={inputClass} value={form.size} onChange={set("size")}>
            {["1-10", "11-50", "51-200", "201-1000", "1000+"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <input className={inputClass} placeholder="Location" value={form.location} onChange={set("location")} />
          <textarea className={`${inputClass} min-h-[90px]`} placeholder="About the company" value={form.about} onChange={set("about")} />
          <textarea className={`${inputClass} min-h-[90px]`} placeholder="Culture" value={form.culture} onChange={set("culture")} />
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="text-xl font-bold">Recruiter details</h2>
            <input className={`${inputClass} opacity-70`} value={user.name} disabled />
            <input className={`${inputClass} opacity-70`} value={user.email} disabled />
            <input className={inputClass} placeholder="Designation" value={form.designation} onChange={set("designation")} />
            <input className={inputClass} placeholder="Phone" value={form.phone} onChange={set("phone")} />
          </Card>

          <Card className="space-y-3">
            <h2 className="text-xl font-bold">Invite recruiters</h2>
            <div className="flex gap-2">
              <input className={inputClass} type="email" placeholder="colleague@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="button" onClick={invite} className={secondaryBtn}>Invite</button>
            </div>
            {form.invites.map((m) => <p key={m} className="text-sm">✉️ {m} <span className="text-[#0A3323]/60">(invite pending)</span></p>)}
          </Card>

          <Card className="space-y-3">
            <h2 className="text-xl font-bold">Trust badge</h2>
            <p className="text-sm text-[#0A3323]/70">Verified companies get a badge on their jobs so candidates can tell real employers from suspicious listings.</p>
            <button type="button" disabled={form.verificationRequested || form.verified} onClick={requestVerification} className={secondaryBtn}>
              {form.verificationRequested ? "Request sent" : "Request verification"}
            </button>
          </Card>
        </div>

        <div className="flex items-center gap-3 lg:col-span-2">
          <button type="submit" className={primaryBtn}>Save profile</button>
          {saved && <span className="text-sm font-semibold text-[#105666]">Saved ✓</span>}
        </div>
      </form>
    </div>
  );
}
