import { useMemo, useState } from "react";
import { CheckCircle2, Mic, MessageSquareText, Send, UserCheck } from "lucide-react";
import { useRecruiter } from "../../context/RecruiterContext";
import { Card, Chip, PageHeader, Stat, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";

const INITIAL_SESSIONS = [
  {
    id: "scr-1",
    candidateId: 1,
    candidateName: "Aarav Sharma",
    jobTitle: "Java Developer",
    format: "Voice",
    status: "Strong",
    isDemo: true,
    answers: [
      {
        qId: 101,
        question: "Explain OOP concepts in Java.",
        expected: "Encapsulation, Inheritance, Polymorphism, Abstraction with examples",
        transcript: "OOP in Java is built around encapsulation, inheritance, polymorphism, and abstraction to keep code modular and reusable.",
        maxMarks: 25,
        rubric: { technical: 11, relevance: 5, explanation: 3, completeness: 3 },
        aiNote: "Covers all four core OOP principles clearly.",
        overrideScore: null,
        recruiterComment: "",
      },
      {
        qId: 102,
        question: "Write a SQL query using JOIN.",
        expected: "INNER/LEFT JOIN syntax with ON condition",
        transcript: "SELECT a.name, j.title FROM applicants a INNER JOIN jobs j ON a.job_id = j.id;",
        maxMarks: 25,
        rubric: { technical: 12, relevance: 5, explanation: 3, completeness: 3 },
        aiNote: "Valid INNER JOIN syntax with clear alias usage.",
        overrideScore: null,
        recruiterComment: "",
      },
      {
        qId: 103,
        question: "Explain your final-year project.",
        expected: "Problem statement, architecture, personal contribution",
        transcript: "I built a Java + MySQL Student Placement Tracker with role-based login and CRUD screens for interview scheduling.",
        maxMarks: 50,
        rubric: { technical: 21, relevance: 10, explanation: 6, completeness: 6 },
        aiNote: "Clear explanation of personal contribution and stack.",
        overrideScore: null,
        recruiterComment: "",
      },
    ],
  },
  {
    id: "scr-2",
    candidateId: 7,
    candidateName: "Priya Das",
    jobTitle: "Frontend Developer",
    format: "Text",
    status: "Good",
    isDemo: true,
    answers: [
      {
        qId: 201,
        question: "How do you prevent unnecessary re-renders in React?",
        expected: "State placement, memoization, stable keys",
        transcript: "I keep state local, use stable list keys, and apply React.memo or useMemo when profiling shows heavy renders.",
        maxMarks: 50,
        rubric: { technical: 20, relevance: 9, explanation: 5, completeness: 4 },
        aiNote: "Good practical instincts; could mention profiler metrics.",
        overrideScore: null,
        recruiterComment: "",
      },
      {
        qId: 202,
        question: "Explain CSS Flexbox vs Grid and when you pick each.",
        expected: "1D vs 2D layout, alignment, responsive grids",
        transcript: "Flexbox is great for one-dimensional rows/columns, while Grid handles two-dimensional page layouts.",
        maxMarks: 50,
        rubric: { technical: 20, relevance: 9, explanation: 5, completeness: 4 },
        aiNote: "Concise and accurate.",
        overrideScore: null,
        recruiterComment: "",
      },
    ],
  },
  {
    id: "scr-3",
    candidateId: 8,
    candidateName: "Rohan Mehta",
    jobTitle: "Backend Developer (Node)",
    format: "Voice",
    status: "Needs review",
    isDemo: true,
    answers: [
      {
        qId: 301,
        question: "How do you secure a REST API in Express?",
        expected: "Auth middleware, input validation, rate limiting, HTTPS, CORS",
        transcript: "I usually add a login check and use HTTPS.",
        maxMarks: 100,
        rubric: { technical: 20, relevance: 10, explanation: 7, completeness: 5 },
        aiNote: "Mentions HTTPS and basic auth, misses validation and rate limiting.",
        overrideScore: null,
        recruiterComment: "",
      },
    ],
  },
  {
    id: "scr-4",
    candidateId: null,
    candidateName: "Sneha Roy",
    jobTitle: "Java Developer",
    format: "Voice",
    status: "Manual review",
    isDemo: true,
    answers: [
      {
        qId: 401,
        question: "Explain how HashMap works internally in Java.",
        expected: "Hashing, buckets, equals/hashCode, collisions",
        transcript: "It stores key-value pairs using hashCode to find buckets and handles collisions with linked lists or trees in Java 8+.",
        maxMarks: 100,
        rubric: { technical: 36, relevance: 12, explanation: 9, completeness: 8 },
        aiNote: "Strong core answer; audio cut off before discussing equals() contract. Flagged for manual review.",
        overrideScore: null,
        recruiterComment: "",
      },
    ],
  },
];

function computeSessionTotal(session) {
  const max = session.answers.reduce((s, a) => s + a.maxMarks, 0) || 100;
  const earned = session.answers.reduce((s, a) => {
    if (a.overrideScore !== null && a.overrideScore !== undefined && a.overrideScore !== "") {
      return s + Number(a.overrideScore);
    }
    const r = a.rubric;
    return s + r.technical + r.relevance + r.explanation + r.completeness;
  }, 0);
  return { earned, max };
}

const RESULT_TONE = {
  Strong: "good",
  Good: "info",
  "Needs review": "warn",
  "Manual review": "warn",
};

export default function Screening() {
  const { jobs, candidates, questionSets, setStage } = useRecruiter();
  const [sectionTab, setSectionTab] = useState("results");
  const [selectedSetId, setSelectedSetId] = useState(questionSets[0]?.id || "");
  const [inviteCandId, setInviteCandId] = useState(candidates[0]?.id || "");
  const [invitedCount, setInvitedCount] = useState(120);

  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState("scr-1");
  const [simName, setSimName] = useState("");
  const [simMode, setSimMode] = useState("Voice");
  const [simAnswers, setSimAnswers] = useState({});
  const [feedback, setFeedback] = useState("");

  const activeSet = questionSets.find((s) => s.id === selectedSetId) || questionSets[0];
  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;
  const visibleSessions = sectionTab === "manual"
    ? sessions.filter((s) => s.status === "Manual review" || s.status === "Needs review")
    : sessions;

  const overviewStats = useMemo(() => {
    const completed = sessions.length;
    const recommended = sessions.filter((s) => s.status === "Strong" || s.status === "Good").length;
    const manual = sessions.filter((s) => s.status === "Manual review" || s.status === "Needs review").length;
    return {
      invited: invitedCount,
      completed: 86 + (completed - 4),
      recommended: 42 + (recommended - 2),
      manual: 18 + (manual - 2),
    };
  }, [sessions, invitedCount]);

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3000);
  };

  const inviteCandidate = () => {
    const cand = candidates.find((c) => c.id === Number(inviteCandId));
    if (!cand || !activeSet) return;
    setInvitedCount((c) => c + 1);
    notify(`Invited ${cand.name} to complete "${activeSet.name}" (${activeSet.timeLimitMin} mins).`);
  };

  const updateOverride = (sessionId, qId, field, value) => {
    setSessions((prev) =>
      prev.map((sess) => {
        if (sess.id !== sessionId) return sess;
        const nextAnswers = sess.answers.map((a) => (a.qId === qId ? { ...a, [field]: value } : a));
        const updatedSess = { ...sess, answers: nextAnswers };
        const { earned, max } = computeSessionTotal(updatedSess);
        const pct = Math.round((earned / (max || 1)) * 100);
        const nextStatus = pct >= 80 ? "Strong" : pct >= 65 ? "Good" : "Needs review";
        return { ...updatedSess, status: nextStatus };
      })
    );
  };

  const sendToShortlist = (sess) => {
    if (sess.candidateId) {
      setStage(sess.candidateId, "Shortlisted");
    }
    notify(`Shortlisted ${sess.candidateName} for outreach.`);
  };

  const submitSimulatedInterview = (e) => {
    e.preventDefault();
    if (!simName.trim() || !activeSet) return;
    const job = jobs.find((j) => j.id === activeSet.jobId);
    const qs = activeSet.questions.length ? activeSet.questions : [];
    if (!qs.length) return;

    const evaluated = qs.map((q) => {
      const ans = (simAnswers[q.id] || "").trim();
      const ratio = ans.length > 60 ? 0.85 : ans.length > 20 ? 0.65 : 0.35;
      const tech = Math.round(q.marks * 0.5 * ratio);
      const rel = Math.round(q.marks * 0.2 * ratio);
      const exp = Math.round(q.marks * 0.15 * ratio);
      const comp = Math.round(q.marks * 0.15 * ratio);
      return {
        qId: q.id,
        question: q.text,
        expected: q.expected,
        transcript: ans || "(No response provided)",
        maxMarks: q.marks,
        rubric: { technical: tech, relevance: rel, explanation: exp, completeness: comp },
        aiNote: "DEMO DATA: Evaluated against question criteria from Interview Questions.",
        overrideScore: null,
        recruiterComment: "",
      };
    });

    const newSess = {
      id: `scr-${Date.now()}`,
      candidateId: null,
      candidateName: simName.trim(),
      jobTitle: job?.title || activeSet.name,
      format: simMode,
      status: "Manual review",
      isDemo: true,
      answers: evaluated,
    };
    const { earned, max } = computeSessionTotal(newSess);
    const pct = Math.round((earned / (max || 1)) * 100);
    newSess.status = pct >= 80 ? "Strong" : pct >= 65 ? "Good" : "Needs review";

    setSessions((s) => [newSess, ...s]);
    setActiveSessionId(newSess.id);
    setSimName("");
    setSimAnswers({});
    setSectionTab("results");
    notify(`Completed AI screening for ${newSess.candidateName} (${earned}/${max}).`);
  };

  return (
    <div>
      <PageHeader
        title="Screening"
        subtitle="Conduct automated assessments from your Interview Questions sets and review AI-evaluated scores."
        action={<Chip tone="warn">DEMO DATA · Illustrative Screening Figures</Chip>}
      />

      {feedback && (
        <div className="mb-4 rounded-xl bg-[#0A3323] px-4 py-2.5 text-sm font-medium text-[#F7F4D5]">
          {feedback}
        </div>
      )}

      {/* Overview */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Invited" value={overviewStats.invited} hint="Illustrative figure" />
        <Stat label="Completed" value={overviewStats.completed} hint="Illustrative figure" />
        <Stat label="AI Recommended" value={overviewStats.recommended} hint="Illustrative figure" />
        <Stat label="Manual Review" value={overviewStats.manual} hint="Illustrative figure" />
      </div>

      {/* Assign Question Set & Invite */}
      <Card className="mb-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Assigned Question Set</label>
            <select className={inputClass} value={selectedSetId} onChange={(e) => setSelectedSetId(e.target.value)}>
              {questionSets.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.questions.length} Qs · {s.timeLimitMin}m)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#0A3323]/70">Invite Applicant</label>
            <select className={inputClass} value={inviteCandId} onChange={(e) => setInviteCandId(e.target.value)}>
              {candidates.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.title}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button type="button" onClick={inviteCandidate} className={`${primaryBtn} w-full`}>
              <span className="inline-flex items-center justify-center gap-1.5"><Send size={14} /> Send Screening Invite</span>
            </button>
          </div>
        </div>
      </Card>

      {/* Inner Section Tabs */}
      <div className="mb-5 flex flex-wrap gap-2 border-b border-[#0A3323]/15 pb-3">
        {[
          ["results", "Completed & AI Evaluation"],
          ["manual", "Manual Review"],
          ["simulator", "Run Candidate Assessment"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSectionTab(id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${
              sectionTab === id ? "bg-[#0A3323] text-[#F7F4D5]" : "bg-white text-[#0A3323] ring-1 ring-[#0A3323]/15"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {(sectionTab === "results" || sectionTab === "manual") && (
        <div className="grid items-start gap-5 lg:grid-cols-12">
          <Card className="overflow-hidden border border-[#0A3323]/12 p-0 shadow-sm lg:sticky lg:top-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#0A3323]/10 bg-[#F7F4D5]/45 px-4 py-3">
              <div>
                <h2 className="text-base font-bold text-[#0A3323]">
                  {sectionTab === "manual" ? "Manual Review Queue" : "Individual Candidate Evaluation"}
                </h2>
                <p className="text-xs text-[#0A3323]/65">{visibleSessions.length} evaluated candidate(s)</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#0A3323] text-[11px] font-semibold uppercase tracking-wider text-[#F7F4D5]">
                    <th className="px-3.5 py-3">Candidate</th>
                    <th className="px-3 py-3">Score</th>
                    <th className="px-3 py-3">Assessment</th>
                    <th className="px-3.5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0A3323]/10 bg-white">
                  {visibleSessions.map((sess) => {
                    const { earned, max } = computeSessionTotal(sess);
                    const isSel = sess.id === activeSessionId;
                    const initials = sess.candidateName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
                    return (
                      <tr
                        key={sess.id}
                        onClick={() => setActiveSessionId(sess.id)}
                        className={`cursor-pointer transition-colors ${isSel ? "bg-[#F7F4D5]/75" : "hover:bg-[#F7F4D5]/40"}`}
                      >
                        <td className="px-3.5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#105666]/15 text-xs font-bold text-[#105666]">
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-bold text-[#0A3323]">{sess.candidateName}</p>
                              <p className="truncate text-xs text-[#0A3323]/65">{sess.jobTitle} · {sess.format}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="rounded-md bg-[#F7F4D5] px-2 py-0.5 text-xs font-bold text-[#0A3323] ring-1 ring-[#0A3323]/10">
                            {earned}/{max}
                          </span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <Chip tone={RESULT_TONE[sess.status] || "neutral"}>{sess.status}</Chip>
                        </td>
                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setActiveSessionId(sess.id); }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                              isSel
                                ? "bg-[#0A3323] text-[#F7F4D5]"
                                : "border border-[#0A3323]/25 bg-white text-[#0A3323] hover:bg-[#F7F4D5]"
                            }`}
                          >
                            {isSel ? "Viewing" : "Review"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="space-y-4 lg:col-span-7">
            {!activeSession ? (
              <p className="text-sm text-[#0A3323]/70">Select a candidate to inspect their AI evaluation.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#0A3323]/10 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold">{activeSession.candidateName}</h2>
                      <Chip tone="warn">DEMO DATA</Chip>
                      <Chip tone={RESULT_TONE[activeSession.status] || "neutral"}>{activeSession.status}</Chip>
                    </div>
                    <p className="text-xs text-[#0A3323]/70">
                      {activeSession.jobTitle} · Total: <strong>{computeSessionTotal(activeSession).earned}/{computeSessionTotal(activeSession).max}</strong>
                    </p>
                  </div>
                  <button type="button" onClick={() => sendToShortlist(activeSession)} className={primaryBtn}>
                    <span className="inline-flex items-center gap-1.5"><UserCheck size={15} /> Send to Shortlist</span>
                  </button>
                </div>

                <p className="rounded-lg bg-[#105666]/10 px-3 py-2 text-xs text-[#105666]">
                  AI recommendations support recruiter decisions and never automatically reject candidates. Override any score below.
                </p>

                <div className="space-y-4">
                  {activeSession.answers.map((a, idx) => {
                    const aiTotal = a.rubric.technical + a.rubric.relevance + a.rubric.explanation + a.rubric.completeness;
                    const finalMark = a.overrideScore !== null && a.overrideScore !== "" ? a.overrideScore : aiTotal;
                    return (
                      <div key={a.qId} className="rounded-xl border border-[#0A3323]/15 bg-[#F7F4D5]/35 p-4 text-sm space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold">Q{idx + 1}. {a.question}</p>
                          <Chip tone="info">{finalMark} / {a.maxMarks} marks</Chip>
                        </div>
                        <div className="rounded-lg bg-white p-3 text-xs">
                          <p className="font-semibold text-[#105666]">Submitted Answer / Transcript:</p>
                          <p className="mt-1 text-[#0A3323]/85">{a.transcript}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                          <div className="rounded bg-white px-2.5 py-1.5">Tech: <strong>{a.rubric.technical}</strong></div>
                          <div className="rounded bg-white px-2.5 py-1.5">Relevance: <strong>{a.rubric.relevance}</strong></div>
                          <div className="rounded bg-white px-2.5 py-1.5">Explanation: <strong>{a.rubric.explanation}</strong></div>
                          <div className="rounded bg-white px-2.5 py-1.5">Complete: <strong>{a.rubric.completeness}</strong></div>
                        </div>
                        <p className="text-xs text-[#0A3323]/80"><strong>AI Explanation:</strong> {a.aiNote}</p>
                        <p className="text-xs text-[#0A3323]/70"><strong>Expected Rubric:</strong> {a.expected}</p>
                        <div className="grid gap-2 pt-1 sm:grid-cols-3">
                          <input
                            type="number"
                            min="0"
                            max={a.maxMarks}
                            className={`${inputClass} py-1.5 text-xs`}
                            placeholder={`Override (0–${a.maxMarks})`}
                            value={a.overrideScore ?? ""}
                            onChange={(e) => updateOverride(activeSession.id, a.qId, "overrideScore", e.target.value)}
                          />
                          <input
                            className={`${inputClass} py-1.5 text-xs sm:col-span-2`}
                            placeholder="Recruiter comment & decision note..."
                            value={a.recruiterComment || ""}
                            onChange={(e) => updateOverride(activeSession.id, a.qId, "recruiterComment", e.target.value)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {sectionTab === "simulator" && activeSet && (
        <Card className="max-w-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Run Candidate Assessment</h2>
              <p className="text-xs text-[#0A3323]/70">Using set: <strong>{activeSet.name}</strong> ({activeSet.timeLimitMin} min limit)</p>
            </div>
            <Chip tone="warn">DEMO SIMULATOR</Chip>
          </div>
          <form onSubmit={submitSimulatedInterview} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={inputClass} placeholder="Candidate name..." required value={simName} onChange={(e) => setSimName(e.target.value)} />
              <select className={inputClass} value={simMode} onChange={(e) => setSimMode(e.target.value)}>
                <option value="Voice">Voice-based (Transcript)</option>
                <option value="Text">Text-based</option>
              </select>
            </div>
            {activeSet.questions.map((q, i) => (
              <div key={q.id} className="rounded-xl bg-[#F7F4D5]/50 p-3">
                <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                  {simMode === "Voice" ? <Mic size={14} className="text-[#105666]" /> : <MessageSquareText size={14} className="text-[#105666]" />}
                  Q{i + 1}. {q.text} ({q.marks} marks · {q.type})
                </p>
                <textarea
                  className={`${inputClass} min-h-[70px] text-sm`}
                  placeholder={simMode === "Voice" ? "Enter or dictate candidate voice transcript..." : "Type candidate response..."}
                  value={simAnswers[q.id] || ""}
                  onChange={(e) => setSimAnswers({ ...simAnswers, [q.id]: e.target.value })}
                />
              </div>
            ))}
            <button type="submit" className={primaryBtn}>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={15} /> Submit &amp; Run AI Rubric Evaluation</span>
            </button>
          </form>
        </Card>
      )}
    </div>
  );
}
