import { useEffect, useMemo, useState } from "react";
import { Download, Eye, FileText, Search, Trash2, X } from "lucide-react";
import { useRecruiter } from "../../context/RecruiterContext";
import { APPLICATION_STATUSES } from "../../data/recruiterSampleData";
import { Card, Chip, PageHeader, Stat, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";
import { createDemoResumePdfBlob, formatBytes } from "../../utils/demoResumePdf";

const STATUS_TONE = {
  New: "info",
  "Under Review": "warn",
  Shortlisted: "good",
  "Interview Scheduled": "info",
  "Selected / Hired": "good",
  Rejected: "warn",
};

const PAGE_SIZE = 5;

export default function Applicants() {
  const { jobs, candidates, setStage, togglePool, removeDemoData } = useRecruiter();

  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expFilter, setExpFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState("");

  // Resume modal state
  const [resumeModal, setResumeModal] = useState({ open: false, loading: false, error: "", url: "", resume: null });

  const selected = candidates.find((c) => c.id === selectedId) || null;
  const hasDemo = candidates.some((c) => c.isDemo);

  // Summary counts from actual records
  const counts = useMemo(() => {
    const byStatus = (st) => candidates.filter((c) => c.stage === st).length;
    return {
      total: candidates.length,
      newApps: byStatus("New"),
      underReview: byStatus("Under Review"),
      shortlisted: byStatus("Shortlisted"),
      interview: byStatus("Interview Scheduled"),
      selected: byStatus("Selected / Hired"),
    };
  }, [candidates]);

  const filtered = useMemo(() => {
    return candidates
      .filter((c) => {
        if (search.trim() && !c.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
        if (jobFilter !== "All" && c.jobId !== Number(jobFilter)) return false;
        if (statusFilter !== "All" && c.stage !== statusFilter) return false;
        if (expFilter === "Fresher" && c.exp !== 0) return false;
        if (expFilter === "1-2" && (c.exp < 1 || c.exp > 2)) return false;
        if (expFilter === "3+" && c.exp < 3) return false;
        return true;
      })
      .sort((a, b) => {
        const da = new Date(a.appliedDate || 0).getTime();
        const db = new Date(b.appliedDate || 0).getTime();
        return sortOrder === "asc" ? da - db : db - da;
      });
  }, [candidates, search, jobFilter, statusFilter, expFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    return () => {
      if (resumeModal.url) URL.revokeObjectURL(resumeModal.url);
    };
  }, [resumeModal.url]);

  const handleStatusChange = (id, nextStatus, name) => {
    setStage(id, nextStatus);
    setFeedback(`Updated ${name}'s status to "${nextStatus}".`);
    setTimeout(() => setFeedback(""), 3000);
  };

  const openResumeModal = (applicant) => {
    if (!applicant?.resume) return;
    setResumeModal({ open: true, loading: true, error: "", url: "", resume: applicant.resume });

    setTimeout(() => {
      try {
        if (applicant.resume.format === "DOCX") {
          setResumeModal({
            open: true,
            loading: false,
            error: "Inline preview is not supported for DOCX files. Use Download Resume to inspect the original document.",
            url: "",
            resume: applicant.resume,
          });
          return;
        }
        const blob = createDemoResumePdfBlob();
        const url = URL.createObjectURL(blob);
        setResumeModal({ open: true, loading: false, error: "", url, resume: applicant.resume });
      } catch {
        setResumeModal({
          open: true,
          loading: false,
          error: "Unable to load resume preview. Try downloading the file instead.",
          url: "",
          resume: applicant.resume,
        });
      }
    }, 250);
  };

  const downloadResume = (applicant) => {
    if (!applicant?.resume) return;
    const blob =
      applicant.resume.format === "PDF"
        ? createDemoResumePdfBlob()
        : new Blob([`Resume for ${applicant.name} (${applicant.resume.filename})`], {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = applicant.resume.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Applicants"
        subtitle="Manage applications, inspect candidate profiles, review resumes, and update hiring stages."
        action={
          hasDemo && (
            <button type="button" onClick={removeDemoData} className={secondaryBtn}>
              <span className="inline-flex items-center gap-1.5">
                <Trash2 size={14} /> Remove Demo Data
              </span>
            </button>
          )
        }
      />

      {feedback && (
        <div className="mb-4 rounded-xl bg-[#0A3323] px-4 py-2.5 text-sm font-medium text-[#F7F4D5]">
          {feedback}
        </div>
      )}

      {/* 1. Summary cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Total Applicants" value={counts.total} />
        <Stat label="New Applications" value={counts.newApps} />
        <Stat label="Under Review" value={counts.underReview} />
        <Stat label="Shortlisted" value={counts.shortlisted} />
        <Stat label="Interview Scheduled" value={counts.interview} />
        <Stat label="Selected" value={counts.selected} />
      </div>

      {/* 2. Search, Filters & Sort */}
      <Card className="mb-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search size={16} className="pointer-events-none absolute left-3 top-3.5 text-[#0A3323]/50" />
            <input
              className={`${inputClass} pl-9`}
              placeholder="Search by applicant name..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className={inputClass} value={jobFilter} onChange={(e) => { setJobFilter(e.target.value); setPage(1); }}>
            <option value="All">All jobs</option>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
          <select className={inputClass} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="All">All statuses</option>
            {APPLICATION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <select className={inputClass} value={expFilter} onChange={(e) => { setExpFilter(e.target.value); setPage(1); }}>
              <option value="All">All exp</option>
              <option value="Fresher">Fresher</option>
              <option value="1-2">1–2 yrs</option>
              <option value="3+">3+ yrs</option>
            </select>
            <select className={inputClass} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
              <option value="desc">Newest</option>
              <option value="asc">Oldest</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Aesthetic Applicant Management Table */}
      <Card className="overflow-hidden border border-[#0A3323]/12 p-0 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A3323]/10 bg-[#F7F4D5]/40 px-5 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0A3323]/70">
            Applicant Directory · {filtered.length} Total
          </p>
          <p className="text-xs text-[#0A3323]/60">Click any applicant name to inspect full profile &amp; resume</p>
        </div>

        <div className="overflow-x-auto">
          {paginated.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#0A3323]/70">
              No applicants match your current search or filters.
            </div>
          ) : (
            <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#0A3323] text-[11px] font-semibold uppercase tracking-wider text-[#F7F4D5]">
                  <th className="px-4 py-3.5">Applicant Name</th>
                  <th className="px-4 py-3.5">Applied Job</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Applied Date</th>
                  <th className="px-4 py-3.5">Experience</th>
                  <th className="px-4 py-3.5">Education</th>
                  <th className="px-4 py-3.5">Resume</th>
                  <th className="px-4 py-3.5">Application Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A3323]/10 bg-white">
                {paginated.map((c) => {
                  const job = jobs.find((j) => j.id === c.jobId);
                  const initials = c.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
                  return (
                    <tr key={c.id} className="transition-colors even:bg-[#F7F4D5]/20 hover:bg-[#F7F4D5]/55">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {c.avatar ? (
                            <img src={c.avatar} alt={c.name} className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#105666]/25" />
                          ) : (
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#105666]/15 text-xs font-bold text-[#105666] ring-1 ring-[#105666]/20">
                              {initials}
                            </span>
                          )}
                          <div>
                            <button
                              type="button"
                              onClick={() => setSelectedId(c.id)}
                              className="text-left font-bold text-[#0A3323] hover:text-[#105666] hover:underline cursor-pointer"
                            >
                              {c.name}
                            </button>
                            <p className="text-xs text-[#0A3323]/60">{c.title}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block rounded-lg bg-[#F7F4D5] px-2.5 py-1 text-xs font-semibold text-[#0A3323] ring-1 ring-[#0A3323]/10">
                          {job?.title || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#0A3323]/75">{c.email}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-[#0A3323]/75">{c.appliedDate}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-[#0A3323]">
                        {c.expLabel || (c.exp === 0 ? "Fresher" : `${c.exp} yrs`)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#0A3323]/80">{c.education}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {c.resume ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#839958]/20 px-2.5 py-1 text-xs font-semibold text-[#0A3323]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#1f9d55]" />
                            Resume uploaded
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F4D5] px-2.5 py-1 text-xs font-medium text-[#0A3323]/60 ring-1 ring-[#0A3323]/10">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#0A3323]/30" />
                            No resume
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          value={c.stage}
                          onChange={(e) => handleStatusChange(c.id, e.target.value, c.name)}
                          className="rounded-full border border-[#0A3323]/20 bg-[#F7F4D5]/80 px-3 py-1.5 text-xs font-semibold text-[#0A3323] outline-none transition focus:border-[#105666] focus:ring-2 focus:ring-[#105666]/25 cursor-pointer"
                        >
                          {APPLICATION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedId(c.id)}
                            className="rounded-lg bg-[#0A3323] px-3 py-1.5 text-xs font-semibold text-[#F7F4D5] transition hover:bg-[#105666] cursor-pointer"
                          >
                            Profile
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePool(c.id)}
                            className="rounded-lg border border-[#0A3323]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A3323] transition hover:bg-[#F7F4D5] cursor-pointer"
                          >
                            {c.pool ? "Saved" : "Save"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0A3323]/10 bg-[#F7F4D5]/35 px-5 py-3 text-xs text-[#0A3323]/75">
          <span>
            Showing <strong>{paginated.length}</strong> of <strong>{filtered.length}</strong> applicant(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-[#0A3323]/25 bg-white px-3 py-1.5 font-semibold text-[#0A3323] transition hover:bg-[#F7F4D5] disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="px-2 font-semibold">Page {safePage} of {totalPages}</span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-[#0A3323]/25 bg-white px-3 py-1.5 font-semibold text-[#0A3323] transition hover:bg-[#F7F4D5] disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </Card>

      {/* 3. Applicant Profile Side Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setSelectedId(null)}>
          <div
            className="h-full w-full max-w-xl overflow-y-auto bg-[#F7F4D5] p-6 text-[#0A3323] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#0A3323]/15 pb-4">
              <div className="flex items-center gap-3.5">
                {selected.avatar && (
                  <img src={selected.avatar} alt={selected.name} className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-[#105666]/30" />
                )}
                <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold">{selected.name}</h2>
                  
                  <Chip tone={STATUS_TONE[selected.stage] || "neutral"}>{selected.stage}</Chip>
                </div>
                <p className="mt-1 text-sm font-medium text-[#105666]">{selected.title}</p>
                <p className="text-xs text-[#0A3323]/70">
                  Applied for {jobs.find((j) => j.id === selected.jobId)?.title} · {selected.appliedDate}
                </p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="rounded-lg p-1.5 hover:bg-black/5 cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Contact & Basics */}
              <Card className="space-y-2 text-sm">
                <h3 className="text-base font-bold">Candidate Details</h3>
                <p><strong>Email:</strong> {selected.email}</p>
                {selected.phone && <p><strong>Phone:</strong> {selected.phone}</p>}
                {selected.location && <p><strong>Location:</strong> {selected.location}</p>}
                <p><strong>Experience:</strong> {selected.expLabel || (selected.exp === 0 ? "Fresher" : `${selected.exp} years`)}</p>
                <p><strong>Education:</strong> {selected.education}</p>
                {(selected.links?.portfolio || selected.links?.github || selected.links?.linkedin) && (
                  <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-[#105666]">
                    {selected.links.portfolio && <a href={selected.links.portfolio} target="_blank" rel="noreferrer" className="hover:underline">Portfolio</a>}
                    {selected.links.github && <a href={selected.links.github} target="_blank" rel="noreferrer" className="hover:underline">GitHub</a>}
                    {selected.links.linkedin && <a href={selected.links.linkedin} target="_blank" rel="noreferrer" className="hover:underline">LinkedIn</a>}
                  </div>
                )}
              </Card>

              {/* 4. Dedicated Resume Section */}
              <Card className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-base font-bold">
                    <FileText size={17} className="text-[#105666]" /> Resume
                  </h3>
                  {selected.resume ? (
                    <Chip tone="good">{selected.resume.status}</Chip>
                  ) : (
                    <Chip tone="neutral">Not uploaded</Chip>
                  )}
                </div>

                {!selected.resume ? (
                  <p className="rounded-lg bg-[#F7F4D5]/70 p-3 text-sm text-[#0A3323]/75">
                    No resume has been uploaded for this application.
                  </p>
                ) : (
                  <>
                    <div className="rounded-xl bg-[#F7F4D5]/60 p-3 text-xs space-y-1">
                      <p><strong>Filename:</strong> {selected.resume.filename}</p>
                      <p><strong>Format:</strong> {selected.resume.format} · <strong>Size:</strong> {formatBytes(selected.resume.sizeBytes)}</p>
                      <p><strong>Uploaded:</strong> {selected.resume.uploadedAt}</p>
                      {selected.resume.isDemo && (
                        <p className="font-semibold text-[#105666]">Fictional demo resume for UI testing.</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => openResumeModal(selected)} className={primaryBtn}>
                        <span className="inline-flex items-center gap-1.5"><Eye size={15} /> View Resume</span>
                      </button>
                      <button type="button" onClick={() => downloadResume(selected)} className={secondaryBtn}>
                        <span className="inline-flex items-center gap-1.5"><Download size={15} /> Download Resume</span>
                      </button>
                    </div>
                  </>
                )}
              </Card>

              {/* Skills, Experience, Projects, Certifications */}
              <Card className="space-y-3 text-sm">
                <h3 className="text-base font-bold">Skills &amp; Background</h3>
                <div className="flex flex-wrap gap-1.5">
                  {selected.skills.map((sk) => <Chip key={sk}>{sk}</Chip>)}
                </div>
                {selected.workExperience?.length > 0 && (
                  <div>
                    <p className="font-semibold">Work Experience</p>
                    {selected.workExperience.map((w, i) => (
                      <p key={i} className="text-xs text-[#0A3323]/80">{w.role} · {w.company} ({w.duration})</p>
                    ))}
                  </div>
                )}
                {selected.projects?.length > 0 && (
                  <div>
                    <p className="font-semibold">Projects</p>
                    {selected.projects.map((p, i) => (
                      <p key={i} className="text-xs text-[#0A3323]/80"><strong>{p.name}:</strong> {p.desc}</p>
                    ))}
                  </div>
                )}
                {selected.certs?.length > 0 && (
                  <div>
                    <p className="font-semibold">Certifications</p>
                    <p className="text-xs text-[#0A3323]/80">{selected.certs.join(", ")}</p>
                  </div>
                )}
              </Card>

              {/* 5. Application Status Management & History */}
              <Card className="space-y-3 text-sm">
                <h3 className="text-base font-bold">Application Status &amp; History</h3>
                <select
                  className={inputClass}
                  value={selected.stage}
                  onChange={(e) => handleStatusChange(selected.id, e.target.value, selected.name)}
                >
                  {APPLICATION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
                <div className="space-y-1.5 pt-1">
                  {(selected.statusHistory || []).map((h, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-lg bg-[#F7F4D5]/60 px-3 py-1.5 text-xs">
                      <span className="font-semibold">{h.status}</span>
                      <span className="text-[#0A3323]/70">{h.timestamp}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Inline Resume Preview Modal */}
      {resumeModal.open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setResumeModal({ open: false, loading: false, error: "", url: "", resume: null })}
        >
          <div
            className="flex h-[85vh] w-full max-w-3xl flex-col rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#0A3323]/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#0A3323]">{resumeModal.resume?.filename}</h3>
                <p className="text-xs text-[#0A3323]/65">
                  {resumeModal.resume?.format} · {formatBytes(resumeModal.resume?.sizeBytes)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResumeModal({ open: false, loading: false, error: "", url: "", resume: null })}
                className="rounded-lg p-1.5 hover:bg-black/5 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {resumeModal.loading && (
              <div className="flex flex-1 items-center justify-center">
                <div className="h-32 w-full max-w-md animate-pulse rounded-xl bg-[#F7F4D5]" />
              </div>
            )}

            {!resumeModal.loading && resumeModal.error && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                <p className="max-w-md text-sm text-[#0A3323]/80">{resumeModal.error}</p>
                {selected && (
                  <button type="button" onClick={() => downloadResume(selected)} className={primaryBtn}>
                    Download {resumeModal.resume?.filename}
                  </button>
                )}
              </div>
            )}

            {!resumeModal.loading && !resumeModal.error && resumeModal.url && (
              <iframe
                title="Resume preview"
                src={resumeModal.url}
                className="flex-1 w-full rounded-xl border border-[#0A3323]/15"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
