import { useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { useRecruiter } from "../../context/RecruiterContext";
import { Card, Chip, PageHeader, RunningBorder, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";

const BASE = "/recruiter/dashboard";

export default function ManageJobs() {
  const { jobs, toggleJobStatus, updateJob } = useRecruiter();
  const [editing, setEditing] = useState(null);

  const openList = jobs.filter((j) => j.status === "Open");
  const closedList = jobs.filter((j) => j.status === "Closed");

  const startEdit = (job) => {
    setEditing({
      ...job,
      skillsText: Array.isArray(job.skills) ? job.skills.join(", ") : job.skills || "",
    });
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!editing) return;
    updateJob(editing.id, {
      title: editing.title.trim(),
      location: editing.location.trim(),
      workMode: editing.workMode,
      type: editing.type,
      salary: editing.salary,
      experience: editing.experience,
      education: editing.education,
      deadline: editing.deadline,
      description: editing.description,
      skills: editing.skillsText.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setEditing(null);
  };

  const renderJobCard = (j, tone, isOpen) => (
    <RunningBorder key={j.id} tone={tone}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">{j.title}</h3>
            <Chip tone={isOpen ? "good" : "neutral"}>{j.status}</Chip>
          </div>
          <p className="mt-1 text-sm text-[#0A3323]/70">
            {j.location} · {j.workMode} · {j.type} · {j.salary}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => startEdit(j)} className={secondaryBtn}>
            Edit job
          </button>
          <button type="button" onClick={() => toggleJobStatus(j.id)} className={secondaryBtn}>
            {isOpen ? "Close job" : "Reopen job"}
          </button>
        </div>
      </div>
    </RunningBorder>
  );

  return (
    <div>
      <PageHeader
        title="Manage jobs"
        subtitle="Edit, pause, reopen, or review previously closed job listings."
        action={<Link to={`${BASE}/post-job`} className={primaryBtn}>Post a job</Link>}
      />

      <h2 className="mb-3 text-lg font-bold text-[#0A3323]">Active job posts ({openList.length})</h2>
      {openList.length === 0 ? (
        <Card className="mb-6 text-sm text-[#0A3323]/70">No active jobs right now.</Card>
      ) : (
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          {openList.map((j) => renderJobCard(j, "theme", true))}
        </div>
      )}

      <h2 className="mb-3 text-lg font-bold text-[#0A3323]">Previously posted &amp; closed jobs ({closedList.length})</h2>
      {closedList.length === 0 ? (
        <Card className="text-sm text-[#0A3323]/70">No closed jobs yet.</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {closedList.map((j) => renderJobCard(j, "safe", false))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditing(null)}>
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between border-b border-[#0A3323]/10 pb-3">
              <h2 className="text-xl font-bold">Edit job</h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1 hover:bg-black/5 cursor-pointer">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={saveEdit} className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Job Title</label>
                <input className={inputClass} required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Salary</label>
                <input className={inputClass} value={editing.salary} onChange={(e) => setEditing({ ...editing, salary: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Location</label>
                <input className={inputClass} required value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Work Mode</label>
                <select className={inputClass} value={editing.workMode} onChange={(e) => setEditing({ ...editing, workMode: e.target.value })}>
                  <option>On-site</option><option>Hybrid</option><option>Remote</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Employment Type</label>
                <select className={inputClass} value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}>
                  <option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Experience</label>
                <input className={inputClass} value={editing.experience || ""} onChange={(e) => setEditing({ ...editing, experience: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Skills (comma-separated)</label>
                <input className={inputClass} value={editing.skillsText} onChange={(e) => setEditing({ ...editing, skillsText: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Description</label>
                <textarea className={`${inputClass} min-h-[120px]`} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2 md:col-span-2">
                <button type="button" onClick={() => setEditing(null)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save changes</button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
