import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, ChevronDown, ChevronUp, FileText, RefreshCw, Sparkles } from "lucide-react";
import { useRecruiter } from "../../context/RecruiterContext";
import { Card, Chip, PageHeader, RunningBorder, Stat, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";

function evaluateCandidateForJob(c, job, weights) {
  const reqSkills = job?.skills || [];
  const prefSkills = job?.preferredSkills || ["Git", "REST APIs", "TypeScript", "Docker"];
  const candSkillsLower = (c.skills || []).map((s) => s.toLowerCase());
  const projectText = (c.projects || []).map((p) => `${p.name} ${p.desc}`).join(" ").toLowerCase();
  const workText = (c.workExperience || []).map((w) => `${w.role} ${w.company}`).join(" ").toLowerCase();
  const certText = (c.certs || []).join(" ").toLowerCase();

  // B. Job-specific skill matching with real evidence
  const skillEvidence = reqSkills.map((sk) => {
    const low = sk.toLowerCase();
    const inProj = projectText.includes(low);
    const inWork = workText.includes(low);
    const inCert = certText.includes(low);
    const inList = candSkillsLower.includes(low);

    if (inWork) return { skill: sk, evidence: "Work experience evidence found", status: "Matched", score: 100 };
    if (inProj) return { skill: sk, evidence: "Project implementation evidence", status: "Matched", score: 95 };
    if (inCert) return { skill: sk, evidence: "Certification evidence found", status: "Matched", score: 85 };
    if (inList) return { skill: sk, evidence: "Listed in skills (no project proof)", status: "Listed Only", score: 65 };
    return { skill: sk, evidence: "Not found", status: "Missing", score: 0 };
  });

  const matchedReq = skillEvidence.filter((x) => x.status !== "Missing").map((x) => x.skill);
  const missingReq = skillEvidence.filter((x) => x.status === "Missing").map((x) => x.skill);
  const reqSkillScore = skillEvidence.length
    ? Math.round((matchedReq.length / skillEvidence.length) * 100)
    : 0;

  const prefMatched = prefSkills.filter((sk) => candSkillsLower.includes(sk.toLowerCase()));
  const prefScore = prefSkills.length ? Math.round((prefMatched.length / prefSkills.length) * 100) : null;
  const extraSkills = (c.skills || []).filter(
    (sk) =>
      !reqSkills.some((r) => r.toLowerCase() === sk.toLowerCase()) &&
      !prefSkills.some((p) => p.toLowerCase() === sk.toLowerCase())
  );

  // Relevant experience
  const minExp = job?.minExp ?? 0;
  const expScore = minExp > 0 ? Math.min(100, Math.round(((c.exp || 0) / minExp) * 100)) : 100;

  // Project relevance
  const projectMatches = skillEvidence.filter((x) => x.evidence.includes("Project")).length;
  const projectScore =
    c.projects && c.projects.length > 0
      ? Math.min(100, 65 + projectMatches * 15 + Math.min(20, c.projects.length * 10))
      : Math.min(100, Math.round(reqSkillScore * 0.5));

  // Education relevance
  const eduScore = c.education ? 90 : null;

  // Weighted normalization (skip unavailable categories rather than penalizing)
  const parts = [
    { key: "reqSkill", label: "Required skill match", score: reqSkillScore, weight: weights.reqSkill },
    { key: "exp", label: "Relevant experience", score: expScore, weight: weights.exp },
    { key: "project", label: "Project relevance", score: projectScore, weight: weights.project },
    { key: "edu", label: "Education relevance", score: eduScore, weight: weights.edu },
    { key: "pref", label: "Preferred skills", score: prefScore, weight: weights.pref },
  ];

  const available = parts.filter((p) => p.score !== null);
  const totalWeight = available.reduce((s, p) => s + p.weight, 0) || 1;
  const finalScore = Math.round(available.reduce((s, p) => s + p.score * p.weight, 0) / totalWeight);

  const category =
    finalScore >= 80 ? "Strong Match" : finalScore >= 60 ? "Potential Match" : "Low Match";

  const recommendation =
    c.flags?.length > 0
      ? "Needs Further Review"
      : finalScore >= 80
      ? "Strong Match"
      : finalScore >= 60
      ? "Worth Considering"
      : "Skill Gap Identified";

  return {
    finalScore,
    category,
    recommendation,
    reqSkillScore,
    expScore,
    eduScore,
    skillEvidence,
    matchedReq,
    missingReq,
    prefMatched,
    extraSkills,
    parts,
  };
}

export default function CandidateIntelligence() {
  const { candidates, jobs, addNote } = useRecruiter();
  const [params, setParams] = useSearchParams();

  const activeJobs = useMemo(() => jobs.filter((j) => j.status === "Open"), [jobs]);
  const initialCand = candidates.find((x) => x.id === Number(params.get("c"))) || candidates[0];
  const [jobId, setJobId] = useState(initialCand?.jobId || activeJobs[0]?.id || 1);

  const [weights, setWeights] = useState({
    reqSkill: 40,
    exp: 25,
    project: 15,
    edu: 10,
    pref: 10,
  });

  const [showEvidence, setShowEvidence] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [compareIds, setCompareIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const job = activeJobs.find((j) => j.id === Number(jobId)) || activeJobs[0] || jobs[0];
  const jobCandidates = useMemo(
    () => candidates.filter((x) => x.jobId === Number(job?.id)),
    [candidates, job]
  );

  const evaluations = useMemo(() => {
    if (!job) return [];
    return jobCandidates
      .map((cand) => ({ cand, evalRes: evaluateCandidateForJob(cand, job, weights) }))
      .sort((a, b) => b.evalRes.finalScore - a.evalRes.finalScore);
  }, [jobCandidates, job, weights]);

  const selectedEntry =
    evaluations.find((e) => e.cand.id === Number(params.get("c"))) || evaluations[0] || null;

  const runAnalysis = (simulateError = false) => {
    setLoading(true);
    setErrorMsg("");
    setTimeout(() => {
      if (simulateError) {
        setErrorMsg("AI analysis service could not be reached. Showing deterministic rule-based DEMO DATA.");
      }
      setLoading(false);
    }, 220);
  };

  useEffect(() => {
    runAnalysis(false);
  }, [jobId]);

  const toggleCompare = (id) => {
    setCompareIds((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : list.length < 3 ? [...list, id] : list
    );
  };

  if (!job) {
    return <PageHeader title="Candidate Intelligence" subtitle="Post an active job to start evaluating candidates." />;
  }

  const strongCount = evaluations.filter((e) => e.evalRes.category === "Strong Match").length;
  const potentialCount = evaluations.filter((e) => e.evalRes.category === "Potential Match").length;
  const reviewCount = evaluations.filter((e) => e.cand.flags?.length > 0).length;
  const compared = evaluations.filter((e) => compareIds.includes(e.cand.id));

  return (
    <div>
      <PageHeader
        title="Candidate Intelligence"
        subtitle="AI-powered candidate evaluation, skill matching, and recruitment insights."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="warn">DEMO DATA · AI-Assisted Estimate</Chip>
            <button type="button" onClick={() => runAnalysis(false)} className={secondaryBtn}>
              <span className="inline-flex items-center gap-1.5"><RefreshCw size={14} /> Refresh Analysis</span>
            </button>
          </div>
        }
      />

      {/* Job Selector */}
      <Card className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="w-full max-w-md">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#0A3323]/70">
              Active Job Posting
            </label>
            <select
              className={inputClass}
              value={job.id}
              onChange={(e) => {
                setJobId(Number(e.target.value));
                setCompareIds([]);
                setShowEvidence(false);
              }}
            >
              {activeJobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title} ({j.location})</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-[#0A3323]/70">
            Required skills: <strong>{(job.skills || []).join(", ")}</strong>
          </p>
        </div>
      </Card>

      {/* Summary Metrics */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Candidates Analysed" value={evaluations.length} />
        <Stat label="Strong Matches (80–100)" value={strongCount} />
        <Stat label="Potential Matches (60–79)" value={potentialCount} />
        <Stat label="Requiring Review" value={reviewCount} />
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#e5383b]/35 bg-[#e5383b]/10 px-4 py-3 text-sm">
          <span className="flex items-center gap-2"><AlertCircle size={16} className="text-[#e5383b]" /> {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg("")} className="text-xs font-semibold underline cursor-pointer">Dismiss</button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-44 animate-pulse rounded-2xl bg-white/80" />
          <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
        </div>
      ) : evaluations.length === 0 ? (
        <Card className="py-10 text-center text-sm text-[#0A3323]/70">
          No applicants have applied for {job.title} yet.
        </Card>
      ) : (
        <>
          {/* 3. Candidate Evaluation Dashboard Table */}
          <Card className="mb-6 overflow-x-auto p-0">
            <div className="border-b border-[#0A3323]/10 px-4 py-3">
              <h2 className="text-lg font-bold">Candidate Evaluation Dashboard</h2>
              <p className="text-xs text-[#0A3323]/65">
                AI-assisted estimates for {job.title}. Never use scores as an automatic rejection or hiring decision.
              </p>
            </div>
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#0A3323]/15 bg-[#F7F4D5]/60 text-xs uppercase text-[#0A3323]/70">
                  <th className="px-4 py-3">Candidate Name</th>
                  <th className="px-4 py-3">Applied Position</th>
                  <th className="px-4 py-3">Match Score</th>
                  <th className="px-4 py-3">Skill Match</th>
                  <th className="px-4 py-3">Experience</th>
                  <th className="px-4 py-3">Education</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">AI Recommendation</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {evaluations.map(({ cand, evalRes }) => {
                  const isSel = selectedEntry?.cand.id === cand.id;
                  return (
                    <tr key={cand.id} className={`border-b border-[#0A3323]/10 ${isSel ? "bg-[#F7F4D5]/60" : "hover:bg-[#F7F4D5]/30"}`}>
                      <td className="px-4 py-3 font-semibold">
                        <button type="button" onClick={() => setParams({ c: String(cand.id) })} className="text-left hover:text-[#105666] hover:underline cursor-pointer">
                          {cand.name}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-[#0A3323]/80">{cand.title}</td>
                      <td className="px-4 py-3 font-bold">{evalRes.finalScore}%</td>
                      <td className="px-4 py-3">{evalRes.reqSkillScore}%</td>
                      <td className="px-4 py-3">{evalRes.expScore}%</td>
                      <td className="px-4 py-3">{evalRes.eduScore !== null ? `${evalRes.eduScore}%` : "Unavailable"}</td>
                      <td className="px-4 py-3">
                        {cand.flags?.length > 0 ? <Chip tone="warn">Needs Review</Chip> : <Chip tone="good">Clear</Chip>}
                      </td>
                      <td className="px-4 py-3">
                        <Chip tone={evalRes.category === "Strong Match" ? "good" : evalRes.category === "Potential Match" ? "info" : "warn"}>
                          {evalRes.recommendation}
                        </Chip>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setParams({ c: String(cand.id) })} className={secondaryBtn}>
                            Inspect
                          </button>
                          <label className="flex items-center gap-1 text-xs cursor-pointer">
                            <input type="checkbox" checked={compareIds.includes(cand.id)} onChange={() => toggleCompare(cand.id)} />
                            Compare
                          </label>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          {/* 4. Detailed Candidate Intelligence Profile */}
          {selectedEntry && (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-3">
                {/* A. AI Candidate Summary & B. Job-specific Skill Matching */}
                <RunningBorder tone={selectedEntry.cand.flags?.length ? "flag" : "safe"} className="lg:col-span-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-2xl font-bold">{selectedEntry.cand.name}</h2>
                        <Chip tone="warn">DEMO DATA</Chip>
                        <Chip tone="info">{selectedEntry.evalRes.recommendation}</Chip>
                      </div>
                      <p className="text-sm text-[#0A3323]/70">
                        {selectedEntry.cand.title} · {selectedEntry.cand.exp === 0 ? "Fresher" : `${selectedEntry.cand.exp} yr(s)`} · {selectedEntry.cand.education}
                      </p>
                    </div>
                  </div>

                  {/* A. AI Candidate Summary */}
                  <div className="mt-4 rounded-xl bg-[#F7F4D5]/60 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#105666]">
                      <Sparkles size={13} /> AI Candidate Summary (DEMO DATA)
                    </p>
                    <p className="mt-1 text-sm">{selectedEntry.cand.summary}</p>
                    {selectedEntry.cand.certs?.length > 0 && (
                      <p className="mt-1.5 text-xs text-[#0A3323]/75">
                        <strong>Certifications:</strong> {selectedEntry.cand.certs.join(", ")}
                      </p>
                    )}
                  </div>

                  {/* Job-Specific Skill Matching Table */}
                  <div className="mt-4">
                    <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#0A3323]/75">
                      Job-Specific Skill Matching
                    </h3>
                    <div className="overflow-x-auto rounded-xl border border-[#0A3323]/10">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#0A3323]/10 bg-[#F7F4D5]/60">
                            <th className="px-3 py-2">Required Skill</th>
                            <th className="px-3 py-2">Candidate Evidence</th>
                            <th className="px-3 py-2">Match</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedEntry.evalRes.skillEvidence.map((row) => (
                            <tr key={row.skill} className="border-b border-[#0A3323]/10 last:border-0">
                              <td className="px-3 py-2 font-semibold">{row.skill}</td>
                              <td className="px-3 py-2 text-[#0A3323]/80">{row.evidence}</td>
                              <td className="px-3 py-2">
                                <Chip tone={row.status === "Matched" ? "good" : row.status === "Listed Only" ? "info" : "warn"}>
                                  {row.status}
                                </Chip>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#0A3323]/75">
                      <span><strong>Preferred matched:</strong> {selectedEntry.evalRes.prefMatched.join(", ") || "None"}</span>
                      <span>·</span>
                      <span><strong>Additional skills:</strong> {selectedEntry.evalRes.extraSkills.join(", ") || "None"}</span>
                    </div>
                  </div>
                </RunningBorder>

                {/* Match Score Breakdown (Configurable Weights) */}
                <Card className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#0A3323]/70">Match Score Breakdown</p>
                    <p className="mt-1 text-4xl font-bold text-[#0A3323]">{selectedEntry.evalRes.finalScore}%</p>
                    <p className="text-xs text-[#0A3323]/65">
                      AI-assisted estimate ({selectedEntry.evalRes.category})
                    </p>
                  </div>

                  <div className="space-y-2.5 border-t border-[#0A3323]/10 pt-3 text-xs">
                    {selectedEntry.evalRes.parts.map((p) => (
                      <div key={p.key}>
                        <div className="mb-1 flex justify-between">
                          <span>{p.label} ({p.weight}%)</span>
                          <span className="font-semibold">{p.score !== null ? `${p.score}%` : "Unavailable"}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="60"
                          step="5"
                          value={weights[p.key]}
                          onChange={(e) => setWeights({ ...weights, [p.key]: Number(e.target.value) })}
                          className="w-full accent-[#105666]"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowEvidence((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#105666] hover:underline cursor-pointer"
                  >
                    {showEvidence ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    {showEvidence ? "Hide calculation details" : "Inspect calculation & resume source"}
                  </button>
                  {showEvidence && (
                    <div className="rounded-lg bg-[#F7F4D5]/60 p-2.5 text-xs text-[#0A3323]/80">
                      <p className="flex items-center gap-1 font-semibold">
                        <FileText size={13} /> {selectedEntry.cand.resume ? selectedEntry.cand.resume.filename : "No resume file uploaded"}
                      </p>
                      <p className="mt-1">Final Match Score = Sum(Available Category Score × Weight) / Active Weight Sum.</p>
                    </div>
                  )}
                </Card>
              </div>

              {/* Experience & Project Analysis + Verification & Notes */}
              <div className="grid gap-4 lg:grid-cols-2">
                <Card className="space-y-3 text-sm">
                  <h3 className="text-lg font-bold">Experience &amp; Project Analysis</h3>
                  <div>
                    <p className="text-xs font-bold uppercase text-[#105666]">Professional / Internship Experience</p>
                    {selectedEntry.cand.workExperience?.length > 0 ? (
                      selectedEntry.cand.workExperience.map((w, i) => (
                        <p key={i} className="mt-1 text-xs">{w.role} · {w.company} ({w.duration})</p>
                      ))
                    ) : (
                      <p className="mt-1 text-xs text-[#0A3323]/65">No formal work experience listed (Fresher).</p>
                    )}
                  </div>
                  <div className="border-t border-[#0A3323]/10 pt-2">
                    <p className="text-xs font-bold uppercase text-[#105666]">Academic Projects &amp; Practical Work</p>
                    {selectedEntry.cand.projects?.length > 0 ? (
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-xs">
                        {selectedEntry.cand.projects.map((p) => (
                          <li key={p.name}><strong>{p.name}:</strong> {p.desc}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-xs text-[#0A3323]/65">No projects listed.</p>
                    )}
                  </div>
                </Card>

                <Card className="space-y-3">
                  <h3 className="text-lg font-bold">Verification Flags &amp; Recruiter Notes</h3>
                  {(!selectedEntry.cand.flags || selectedEntry.cand.flags.length === 0) ? (
                    <p className="text-xs text-[#0A3323]/70">No verification flags for this candidate.</p>
                  ) : (
                    selectedEntry.cand.flags.map((f, i) => (
                      <div key={i} className="flex items-start gap-2 rounded-lg bg-[#D3968C]/20 p-2.5 text-xs">
                        <Chip tone="warn">{f.type}</Chip>
                        <span>{f.text}</span>
                      </div>
                    ))
                  )}
                  <div className="space-y-1 pt-1">
                    {(selectedEntry.cand.notes || []).map((n, i) => (
                      <p key={i} className="rounded-lg bg-[#F7F4D5]/60 px-3 py-1.5 text-xs">• {n}</p>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      placeholder="Add private evaluation note..."
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => { addNote(selectedEntry.cand.id, noteDraft); setNoteDraft(""); }}
                      className={primaryBtn}
                    >
                      Save
                    </button>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* Candidate Comparison */}
          {compared.length >= 2 && (
            <Card className="mt-5 overflow-x-auto">
              <h3 className="mb-3 text-lg font-bold">Candidate Comparison ({compared.length})</h3>
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#0A3323]/15">
                    <th className="py-2 pr-4">Metric</th>
                    {compared.map(({ cand }) => <th key={cand.id} className="py-2 pr-4">{cand.name}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Final Match Score", ({ evalRes }) => `${evalRes.finalScore}% (${evalRes.category})`],
                    ["Required Skill Match", ({ evalRes }) => `${evalRes.reqSkillScore}%`],
                    ["Experience Match", ({ evalRes }) => `${evalRes.expScore}%`],
                    ["Matched Skills", ({ evalRes }) => evalRes.matchedReq.join(", ") || "None"],
                    ["Missing Skills", ({ evalRes }) => evalRes.missingReq.join(", ") || "None"],
                    ["Recommendation", ({ evalRes }) => evalRes.recommendation],
                  ].map(([label, fn]) => (
                    <tr key={label} className="border-b border-[#0A3323]/10">
                      <td className="py-2 pr-4 font-semibold">{label}</td>
                      {compared.map((row) => <td key={row.cand.id} className="py-2 pr-4">{fn(row)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
