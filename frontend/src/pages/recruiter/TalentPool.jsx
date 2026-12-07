import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Eye, FileText, Plus, Search, Sparkles, Tag, Trash2, X } from "lucide-react";
import { useRecruiter } from "../../context/RecruiterContext";
import { APPLICATION_STATUSES } from "../../data/recruiterSampleData";
import { Card, Chip, PageHeader, Stat, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";
import { createDemoResumePdfBlob, formatBytes } from "../../utils/demoResumePdf";

const BASE = "/recruiter/dashboard";
const PRESET_TAGS = [
  "Java Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Fresher",
  "Experienced",
  "High Potential",
  "Future Opportunity",
];
const SHORTLIST_STATUSES = ["Shortlisted", "Interview Scheduled", "Selected / Hired"];

export default function TalentPool() {
  const { candidates, jobs, setStage, togglePool, addTag, removeTag, addNote, removeDemoData } = useRecruiter();

  const [tab, setTab] = useState("shortlist");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  // Shortlist filters
  const [slSearch, setSlSearch] = useState("");
  const [slJob, setSlJob] = useState("All");
  const [slStatus, setSlStatus] = useState("All");
  const [slSort, setSlSort] = useState("date_desc");

  // Talent Pool filters
  const [tpSearch, setTpSearch] = useState("");
  const [tpSkill, setTpSkill] = useState("");
  const [tpExp, setTpExp] = useState("All");
  const [tpTag, setTpTag] = useState("All");
  const [tpSort, setTpSort] = useState("added_desc");

  // Profile drawer & Resume preview modal
  const [selectedId, setSelectedId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [customTag, setCustomTag] = useState("");
  const [resumeModal, setResumeModal] = useState({ open: false, loading: false, error: "", url: "", resume: null });

  const selected = candidates.find((c) => c.id === selectedId) || null;
  const hasDemo = candidates.some((c) => c.isDemo);

  useEffect(() => {
    return () => {
      if (resumeModal.url) URL.revokeObjectURL(resumeModal.url);
    };
  }, [resumeModal.url]);

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3000);
  };

  const shortlistedAll = useMemo(
    () => candidates.filter((c) => SHORTLIST_STATUSES.includes(c.stage)),
    [candidates]
  );
  const poolAll = useMemo(() => candidates.filter((c) => c.pool), [candidates]);

  const recentlyAddedCount = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 86400000;
    return poolAll.filter((c) => new Date(c.poolAddedAt || c.appliedDate || 0).getTime() >= sevenDaysAgo).length;
  }, [poolAll]);

  const allPoolTags = useMemo(() => {
    const set = new Set();
    poolAll.forEach((c) => (c.poolTags || []).forEach((t) => set.add(t)));
    return Array.from(set);
  }, [poolAll]);

  const shortlistedFiltered = useMemo(() => {
    return shortlistedAll
      .filter((c) => {
        if (slSearch.trim() && !c.name.toLowerCase().includes(slSearch.trim().toLowerCase())) return false;
        if (slJob !== "All" && c.jobId !== Number(slJob)) return false;
        if (slStatus !== "All" && c.stage !== slStatus) return false;
        return true;
      })
      .sort((a, b) => {
        if (slSort === "exp_desc") return b.exp - a.exp;
        if (slSort === "exp_asc") return a.exp - b.exp;
        const da = new Date(a.appliedDate || 0).getTime();
        const db = new Date(b.appliedDate || 0).getTime();
        return slSort === "date_asc" ? da - db : db - da;
      });
  }, [shortlistedAll, slSearch, slJob, slStatus, slSort]);

  const poolFiltered = useMemo(() => {
    return poolAll
      .filter((c) => {
        if (tpSearch.trim() && !c.name.toLowerCase().includes(tpSearch.trim().toLowerCase())) return false;
        if (tpSkill.trim() && !c.skills.some((s) => s.toLowerCase().includes(tpSkill.trim().toLowerCase()))) return false;
        if (tpExp === "Fresher" && c.exp !== 0) return false;
        if (tpExp === "1-2" && (c.exp < 1 || c.exp > 2)) return false;
        if (tpExp === "3+" && c.exp < 3) return false;
        if (tpTag !== "All" && !(c.poolTags || []).includes(tpTag)) return false;
        return true;
      })
      .sort((a, b) => {
        if (tpSort === "exp_desc") return b.exp - a.exp;
        if (tpSort === "exp_asc") return a.exp - b.exp;
        const da = new Date(a.poolAddedAt || a.appliedDate || 0).getTime();
        const db = new Date(b.poolAddedAt || b.appliedDate || 0).getTime();
        return tpSort === "added_asc" ? da - db : db - da;
      });
  }, [poolAll, tpSearch, tpSkill, tpExp, tpTag, tpSort]);

  const openResumeModal = (candidate) => {
    if (!candidate?.resume) return;
    setResumeModal({ open: true, loading: true, error: "", url: "", resume: candidate.resume });
    setTimeout(() => {
      try {
        if (candidate.resume.format === "DOCX") {
          setResumeModal({
            open: true,
            loading: false,
            error: "Inline preview is not supported for DOCX files. Download the resume to inspect it.",
            url: "",
            resume: candidate.resume,
          });
          return;
        }
        const url = URL.createObjectURL(createDemoResumePdfBlob());
        setResumeModal({ open: true, loading: false, error: "", url, resume: candidate.resume });
      } catch {
        setResumeModal({
          open: true,
          loading: false,
          error: "Unable to load resume preview.",
          url: "",
          resume: candidate.resume,
        });
      }
    }, 200);
  };

  const downloadResume = (candidate) => {
    if (!candidate?.resume) return;
    const blob =
      candidate.resume.format === "PDF"
        ? createDemoResumePdfBlob()
        : new Blob([`Resume for ${candidate.name}`], {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = candidate.resume.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const executeConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === "unshortlist") {
      setStage(confirmAction.id, "Under Review");
      notify(`Removed ${confirmAction.name} from Shortlist (moved to Under Review).`);
    } else if (confirmAction.type === "removePool") {
      togglePool(confirmAction.id);
      notify(`Removed ${confirmAction.name} from Talent Pool. Original application preserved.`);
    }
    setConfirmAction(null);
  };

  return (
    <div>
      <PageHeader
        title="Shortlist & talent pool"
        subtitle="Manage shortlisted applicants and your private collection of promising candidates."
        action={
          hasDemo && (
            <button type="button" onClick={removeDemoData} className={secondaryBtn}>
              <span className="inline-flex items-center gap-1.5"><Trash2 size={14} /> Remove Demo Data</span>
            </button>
          )
        }
      />

      {feedback && (
        <div className="mb-4 rounded-xl bg-[#0A3323] px-4 py-2.5 text-sm font-medium text-[#F7F4D5]">
          {feedback}
        </div>
      )}

      {/* Summary cards (no invented stats) */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Total Shortlisted Candidates" value={shortlistedAll.length} />
        <Stat label="Total Saved in Talent Pool" value={poolAll.length} />
        <Stat label="Recently Added (Last 7 Days)" value={recentlyAddedCount} />
      </div>

      {/* Separated Tabs */}
      <div className="mb-5 flex flex-wrap gap-2 border-b border-[#0A3323]/15 pb-3">
        <button
          type="button"
          onClick={() => { setTab("shortlist"); setLoading(true); setTimeout(() => setLoading(false), 160); }}
          className={`rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${
            tab === "shortlist" ? "bg-[#0A3323] text-[#F7F4D5]" : "bg-white text-[#0A3323] ring-1 ring-[#0A3323]/15"
          }`}
        >
          Shortlist ({shortlistedAll.length})
        </button>
        <button
          type="button"
          onClick={() => { setTab("pool"); setLoading(true); setTimeout(() => setLoading(false), 160); }}
          className={`rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${
            tab === "pool" ? "bg-[#0A3323] text-[#F7F4D5]" : "bg-white text-[#0A3323] ring-1 ring-[#0A3323]/15"
          }`}
        >
          Talent Pool ({poolAll.length})
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#e5383b]/35 bg-[#e5383b]/10 px-4 py-2.5 text-sm text-[#0A3323]">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg("")} className="text-xs font-semibold underline cursor-pointer">Dismiss</button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-24 animate-pulse rounded-2xl bg-white/80" />
          <div className="h-24 animate-pulse rounded-2xl bg-white/80" />
        </div>
      ) : null}

      {!loading && tab === "shortlist" && (
        <>
          <Card className="mb-4">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="relative">
                <Search size={15} className="pointer-events-none absolute left-3 top-3.5 text-[#0A3323]/50" />
                <input className={`${inputClass} pl-9`} placeholder="Search candidate..." value={slSearch} onChange={(e) => setSlSearch(e.target.value)} />
              </div>
              <select className={inputClass} value={slJob} onChange={(e) => setSlJob(e.target.value)}>
                <option value="All">All jobs</option>
                {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
              </select>
              <select className={inputClass} value={slStatus} onChange={(e) => setSlStatus(e.target.value)}>
                <option value="All">All shortlist statuses</option>
                {SHORTLIST_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
              <select className={inputClass} value={slSort} onChange={(e) => setSlSort(e.target.value)}>
                <option value="date_desc">Sort: Applied Date (Newest)</option>
                <option value="date_asc">Sort: Applied Date (Oldest)</option>
                <option value="exp_desc">Sort: Experience (High–Low)</option>
                <option value="exp_asc">Sort: Experience (Low–High)</option>
              </select>
            </div>
          </Card>

          {shortlistedFiltered.length === 0 ? (
            <Card className="py-10 text-center text-sm text-[#0A3323]/70">No shortlisted candidates yet.</Card>
          ) : (
            <div className="space-y-3">
              {shortlistedFiltered.map((c) => {
                const job = jobs.find((j) => j.id === c.jobId);
                return (
                  <Card key={c.id} className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold">{c.name}</h3>
                        {c.isDemo && <Chip tone="warn">DEMO DATA</Chip>}
                        <Chip tone="good">{c.stage}</Chip>
                        {c.resume ? <Chip tone="info">Resume uploaded</Chip> : <Chip tone="neutral">No resume</Chip>}
                      </div>
                      <p className="text-sm text-[#0A3323]/75">
                        {job?.title || c.title} · {c.expLabel || (c.exp === 0 ? "Fresher" : `${c.exp} yrs`)} · {c.education} · Applied {c.appliedDate}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {c.skills.slice(0, 5).map((s) => <Chip key={s}>{s}</Chip>)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" onClick={() => setSelectedId(c.id)} className={secondaryBtn}>View Profile</button>
                      {c.resume && (
                        <>
                          <button type="button" onClick={() => openResumeModal(c)} className={secondaryBtn}>View Resume</button>
                          <button type="button" onClick={() => downloadResume(c)} className={secondaryBtn}>Download</button>
                        </>
                      )}
                      {!c.pool && (
                        <button type="button" onClick={() => { togglePool(c.id); notify(`Added ${c.name} to Talent Pool.`); }} className={secondaryBtn}>
                          Add to Talent Pool
                        </button>
                      )}
                      <select
                        value={c.stage}
                        onChange={(e) => { setStage(c.id, e.target.value); notify(`Updated ${c.name}'s status to ${e.target.value}.`); }}
                        className="rounded-lg border border-[#0A3323]/20 bg-[#F7F4D5]/70 px-2.5 py-2 text-xs font-semibold"
                      >
                        {APPLICATION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ type: "unshortlist", id: c.id, name: c.name })}
                        className={secondaryBtn}
                      >
                        Remove from Shortlist
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {!loading && tab === "pool" && (
        <>
          <Card className="mb-4">
            <div className="grid gap-3 md:grid-cols-5">
              <div className="relative">
                <Search size={15} className="pointer-events-none absolute left-3 top-3.5 text-[#0A3323]/50" />
                <input className={`${inputClass} pl-9`} placeholder="Search candidate..." value={tpSearch} onChange={(e) => setTpSearch(e.target.value)} />
              </div>
              <input className={inputClass} placeholder="Filter by skill..." value={tpSkill} onChange={(e) => setTpSkill(e.target.value)} />
              <select className={inputClass} value={tpExp} onChange={(e) => setTpExp(e.target.value)}>
                <option value="All">All experience</option>
                <option value="Fresher">Fresher</option>
                <option value="1-2">1–2 yrs</option>
                <option value="3+">3+ yrs</option>
              </select>
              <select className={inputClass} value={tpTag} onChange={(e) => setTpTag(e.target.value)}>
                <option value="All">All tags</option>
                {allPoolTags.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className={inputClass} value={tpSort} onChange={(e) => setTpSort(e.target.value)}>
                <option value="added_desc">Date Added (Newest)</option>
                <option value="added_asc">Date Added (Oldest)</option>
                <option value="exp_desc">Experience (High–Low)</option>
                <option value="exp_asc">Experience (Low–High)</option>
              </select>
            </div>
          </Card>

          {poolFiltered.length === 0 ? (
            <Card className="py-10 text-center text-sm text-[#0A3323]/70">
              Your talent pool is empty. Save promising candidates for future opportunities.
            </Card>
          ) : (
            <div className="space-y-3">
              {poolFiltered.map((c) => {
                const job = jobs.find((j) => j.id === c.jobId);
                return (
                  <Card key={c.id} className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold">{c.name}</h3>
                          {c.isDemo && <Chip tone="warn">DEMO DATA</Chip>}
                          {c.resume ? <Chip tone="info">Resume uploaded</Chip> : <Chip tone="neutral">No resume</Chip>}
                        </div>
                        <p className="text-sm text-[#0A3323]/75">
                          {c.expLabel || (c.exp === 0 ? "Fresher" : `${c.exp} yrs`)} · {c.education}
                          {job ? ` · Applied for ${job.title}` : ""}
                          {c.poolAddedAt ? ` · Added ${c.poolAddedAt}` : ""}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {c.skills.slice(0, 5).map((s) => <Chip key={s}>{s}</Chip>)}
                          {(c.poolTags || []).map((t) => (
                            <span key={t} className="inline-flex items-center gap-1 rounded-full bg-[#105666]/15 px-2.5 py-0.5 text-xs font-semibold text-[#105666]">
                              <Tag size={11} /> {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setSelectedId(c.id)} className={secondaryBtn}>View Profile</button>
                        {c.resume && (
                          <>
                            <button type="button" onClick={() => openResumeModal(c)} className={secondaryBtn}>View Resume</button>
                            <button type="button" onClick={() => downloadResume(c)} className={secondaryBtn}>Download</button>
                          </>
                        )}
                        {job && c.stage !== "Shortlisted" && (
                          <button type="button" onClick={() => { setStage(c.id, "Shortlisted"); notify(`Moved ${c.name} to Shortlist.`); }} className={primaryBtn}>
                            Move to Shortlist
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ type: "removePool", id: c.id, name: c.name })}
                          className={secondaryBtn}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {c.notes?.length > 0 && (
                      <div className="rounded-lg bg-[#F7F4D5]/60 px-3 py-2 text-xs text-[#0A3323]/80">
                        <strong>Notes:</strong> {c.notes.join(" · ")}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Shared Candidate Profile Drawer (reuses Applicants details + links to Candidate Intelligence) */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setSelectedId(null)}>
          <div className="h-full w-full max-w-xl overflow-y-auto bg-[#F7F4D5] p-6 text-[#0A3323] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 border-b border-[#0A3323]/15 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold">{selected.name}</h2>
                  {selected.isDemo && <Chip tone="warn">DEMO DATA</Chip>}
                  <Chip tone="good">{selected.stage}</Chip>
                </div>
                <p className="mt-1 text-sm font-medium text-[#105666]">{selected.title}</p>
                <Link to={`${BASE}/intelligence?c=${selected.id}`} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#105666] hover:underline">
                  <Sparkles size={12} /> Open in Candidate Intelligence
                </Link>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="rounded-lg p-1.5 hover:bg-black/5 cursor-pointer"><X size={20} /></button>
            </div>

            <div className="mt-4 space-y-4">
              <Card className="space-y-1.5 text-sm">
                <h3 className="text-base font-bold">Candidate Details</h3>
                <p><strong>Email:</strong> {selected.email}</p>
                {selected.phone && <p><strong>Phone:</strong> {selected.phone}</p>}
                {selected.location && <p><strong>Location:</strong> {selected.location}</p>}
                <p><strong>Experience:</strong> {selected.expLabel || (selected.exp === 0 ? "Fresher" : `${selected.exp} yrs`)}</p>
                <p><strong>Education:</strong> {selected.education}</p>
                <div className="flex flex-wrap gap-1 pt-2">{selected.skills.map((s) => <Chip key={s}>{s}</Chip>)}</div>
              </Card>

              <Card className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-base font-bold"><FileText size={17} className="text-[#105666]" /> Resume</h3>
                  {selected.resume ? <Chip tone="good">{selected.resume.status}</Chip> : <Chip tone="neutral">Not uploaded</Chip>}
                </div>
                {!selected.resume ? (
                  <p className="text-sm text-[#0A3323]/70">No resume uploaded.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => openResumeModal(selected)} className={primaryBtn}>
                      <span className="inline-flex items-center gap-1.5"><Eye size={15} /> View Resume</span>
                    </button>
                    <button type="button" onClick={() => downloadResume(selected)} className={secondaryBtn}>
                      <span className="inline-flex items-center gap-1.5"><Download size={15} /> Download ({selected.resume.filename})</span>
                    </button>
                  </div>
                )}
              </Card>

              {/* Tags */}
              <Card className="space-y-3 text-sm">
                <h3 className="text-base font-bold">Talent Pool Tags</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(selected.poolTags || []).map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 rounded-full bg-[#105666]/15 px-2.5 py-1 text-xs font-semibold text-[#105666]">
                      {t}
                      <button type="button" onClick={() => removeTag(selected.id, t)} className="hover:text-[#e5383b] cursor-pointer"><X size={12} /></button>
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_TAGS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => addTag(selected.id, t)}
                      className="rounded-full border border-[#0A3323]/20 bg-white px-2.5 py-1 text-xs hover:bg-[#F7F4D5] cursor-pointer"
                    >
                      + {t}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input className={inputClass} placeholder="Add custom tag..." value={customTag} onChange={(e) => setCustomTag(e.target.value)} />
                  <button type="button" onClick={() => { addTag(selected.id, customTag); setCustomTag(""); }} className={secondaryBtn}>
                    <span className="inline-flex items-center gap-1"><Plus size={14} /> Add</span>
                  </button>
                </div>
              </Card>

              {/* Recruiter Notes */}
              <Card className="space-y-3 text-sm">
                <h3 className="text-base font-bold">Recruiter Notes</h3>
                {(selected.notes || []).map((n, i) => <p key={i} className="rounded-lg bg-[#F7F4D5]/60 px-3 py-2 text-xs">• {n}</p>)}
                <div className="flex gap-2">
                  <input className={inputClass} placeholder="Add private recruiter note..." value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} />
                  <button type="button" onClick={() => { addNote(selected.id, noteDraft); setNoteDraft(""); }} className={primaryBtn}>Save</button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmAction(null)}>
          <Card className="w-full max-w-md space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold">Confirm removal</h3>
            <p className="text-sm text-[#0A3323]/80">
              {confirmAction.type === "unshortlist"
                ? `Remove ${confirmAction.name} from the Shortlist? Their application will remain intact under Under Review.`
                : `Remove ${confirmAction.name} from your Talent Pool? Their original application and resume will not be deleted.`}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmAction(null)} className={secondaryBtn}>Cancel</button>
              <button type="button" onClick={executeConfirm} className={primaryBtn}>Confirm</button>
            </div>
          </Card>
        </div>
      )}

      {/* Inline Resume Modal */}
      {resumeModal.open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={() => setResumeModal({ open: false, loading: false, error: "", url: "", resume: null })}>
          <div className="flex h-[85vh] w-full max-w-3xl flex-col rounded-2xl bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between border-b border-[#0A3323]/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#0A3323]">{resumeModal.resume?.filename}</h3>
                <p className="text-xs text-[#0A3323]/65">{resumeModal.resume?.format} · {formatBytes(resumeModal.resume?.sizeBytes)}</p>
              </div>
              <button type="button" onClick={() => setResumeModal({ open: false, loading: false, error: "", url: "", resume: null })} className="rounded-lg p-1.5 hover:bg-black/5 cursor-pointer"><X size={20} /></button>
            </div>
            {resumeModal.loading && <div className="flex flex-1 items-center justify-center"><div className="h-32 w-full max-w-md animate-pulse rounded-xl bg-[#F7F4D5]" /></div>}
            {!resumeModal.loading && resumeModal.error && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                <p className="max-w-md text-sm text-[#0A3323]/80">{resumeModal.error}</p>
                {selected && <button type="button" onClick={() => downloadResume(selected)} className={primaryBtn}>Download {resumeModal.resume?.filename}</button>}
              </div>
            )}
            {!resumeModal.loading && !resumeModal.error && resumeModal.url && (
              <iframe title="Resume preview" src={resumeModal.url} className="flex-1 w-full rounded-xl border border-[#0A3323]/15" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
