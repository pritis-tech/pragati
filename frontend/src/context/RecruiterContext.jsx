/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { SAMPLE_COMPANY, SAMPLE_JOBS, SAMPLE_CANDIDATES } from "../data/recruiterSampleData";

export const FUNNEL = ["New", "Shortlisted", "Interview Scheduled", "Selected / Hired"];

// Transparent score: the recruiter can see (and change) how it is calculated.
export function scoreCandidate(c, job, weights = { skills: 70, experience: 30 }) {
  if (!job) return { matched: [], missing: [], skillPct: 0, expPct: 0, overall: 0 };
  const has = c.skills.map((s) => s.toLowerCase());
  const matched = job.skills.filter((s) => has.includes(s.toLowerCase()));
  const missing = job.skills.filter((s) => !has.includes(s.toLowerCase()));
  const skillPct = job.skills.length ? Math.round((matched.length / job.skills.length) * 100) : 0;
  const expPct = job.minExp > 0 ? Math.min(100, Math.round((c.exp / job.minExp) * 100)) : 100;
  const total = weights.skills + weights.experience || 1;
  const overall = Math.round((skillPct * weights.skills + expPct * weights.experience) / total);
  return { matched, missing, skillPct, expPct, overall };
}

const INITIAL_QUESTION_SETS = [
  {
    id: "qs-java-1",
    name: "Java Developer — Round 1",
    jobId: 4,
    round: "Round 1",
    timeLimitMin: 30,
    questions: [
      { id: 101, text: "Explain OOP concepts in Java.", type: "Technical", difficulty: "Medium", marks: 10, expected: "Encapsulation, Inheritance, Polymorphism, Abstraction with examples" },
      { id: 102, text: "What is polymorphism?", type: "Technical", difficulty: "Easy", marks: 5, expected: "Compile-time overloading vs runtime overriding" },
      { id: 103, text: "Write a SQL query using JOIN.", type: "Practical", difficulty: "Medium", marks: 15, expected: "INNER/LEFT JOIN syntax with ON condition and key columns" },
      { id: 104, text: "Explain your final-year project.", type: "Descriptive", difficulty: "Medium", marks: 10, expected: "Problem statement, architecture, personal contribution, challenges" },
    ],
  },
  {
    id: "qs-fe-1",
    name: "Frontend Developer — Round 1",
    jobId: 1,
    round: "Round 1",
    timeLimitMin: 25,
    questions: [
      { id: 201, text: "How do you prevent unnecessary re-renders in React?", type: "Technical", difficulty: "Medium", marks: 20, expected: "State placement, memoization, stable list keys" },
      { id: 202, text: "Explain CSS Flexbox vs Grid and when you pick each.", type: "Descriptive", difficulty: "Easy", marks: 15, expected: "1D vs 2D layout, alignment, responsive grids" },
    ],
  },
];

const RecruiterContext = createContext(null);

export function RecruiterProvider({ children }) {
  const [company, setCompany] = useState(SAMPLE_COMPANY);
  const [jobs, setJobs] = useState(SAMPLE_JOBS);
  const [candidates, setCandidates] = useState(SAMPLE_CANDIDATES);
  const [lastAction, setLastAction] = useState(null);
  const [questionSets, setQuestionSets] = useState(INITIAL_QUESTION_SETS);

  const addJob = (job) =>
    setJobs((j) => [{ ...job, id: Date.now(), views: 0, applications: 0, saves: 0, shares: 0, status: "Open" }, ...j]);

  const toggleJobStatus = (id) =>
    setJobs((js) => js.map((j) => (j.id === id ? { ...j, status: j.status === "Open" ? "Closed" : "Open" } : j)));

  const updateJob = (id, updates) =>
    setJobs((js) => js.map((j) => (j.id === id ? { ...j, ...updates } : j)));

  const setStage = (id, stage) => {
    const c = candidates.find((x) => x.id === id);
    if (!c || c.stage === stage) return;
    const timestamp = new Date().toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    setLastAction({ id, name: c.name, from: c.stage, to: stage });
    setCandidates((cs) =>
      cs.map((x) =>
        x.id === id
          ? {
              ...x,
              stage,
              statusHistory: [...(x.statusHistory || []), { status: stage, timestamp }],
            }
          : x
      )
    );
  };

  const undo = () => {
    if (!lastAction) return;
    setCandidates((cs) =>
      cs.map((x) =>
        x.id === lastAction.id
          ? {
              ...x,
              stage: lastAction.from,
              statusHistory: (x.statusHistory || []).slice(0, -1),
            }
          : x
      )
    );
    setLastAction(null);
  };

  const togglePool = (id) => {
    const today = new Date().toISOString().slice(0, 10);
    setCandidates((cs) =>
      cs.map((x) =>
        x.id === id
          ? {
              ...x,
              pool: !x.pool,
              poolAddedAt: !x.pool ? x.poolAddedAt || today : x.poolAddedAt,
            }
          : x
      )
    );
  };

  const addTag = (id, tag) => {
    const clean = tag.trim();
    if (!clean) return;
    setCandidates((cs) =>
      cs.map((x) => {
        if (x.id !== id) return x;
        const existing = x.poolTags || [];
        if (existing.includes(clean)) return x;
        return { ...x, poolTags: [...existing, clean] };
      })
    );
  };

  const removeTag = (id, tag) => {
    setCandidates((cs) =>
      cs.map((x) =>
        x.id === id ? { ...x, poolTags: (x.poolTags || []).filter((t) => t !== tag) } : x
      )
    );
  };

  const addNote = (id, text) => {
    if (!text.trim()) return;
    setCandidates((cs) => cs.map((x) => (x.id === id ? { ...x, notes: [...x.notes, text.trim()] } : x)));
  };

  const removeDemoData = () => setCandidates((cs) => cs.filter((x) => !x.isDemo));

  const saveQuestionSet = (qset) => {
    setQuestionSets((prev) => {
      const exists = prev.some((x) => x.id === qset.id);
      return exists ? prev.map((x) => (x.id === qset.id ? qset : x)) : [qset, ...prev];
    });
  };

  return (
    <RecruiterContext.Provider
      value={{
        company,
        setCompany,
        jobs,
        addJob,
        toggleJobStatus,
        updateJob,
        candidates,
        setStage,
        undo,
        lastAction,
        togglePool,
        addTag,
        removeTag,
        addNote,
        removeDemoData,
        questionSets,
        saveQuestionSet,
      }}
    >
      {children}
    </RecruiterContext.Provider>
  );
}

export function useRecruiter() {
  const ctx = useContext(RecruiterContext);
  if (!ctx) throw new Error("useRecruiter must be used inside <RecruiterProvider>");
  return ctx;
}
