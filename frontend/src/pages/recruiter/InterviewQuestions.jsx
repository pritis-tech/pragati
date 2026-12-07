import { useState } from "react";
import { ArrowDown, ArrowUp, Eye, Pencil, Plus, Sparkles, Trash2, X } from "lucide-react";
import { useRecruiter } from "../../context/RecruiterContext";
import { Card, Chip, PageHeader, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";

const TYPES = ["Technical", "MCQ", "Coding", "Practical", "Descriptive"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function InterviewQuestions() {
  const { jobs, questionSets, saveQuestionSet } = useRecruiter();
  const [activeSetId, setActiveSetId] = useState(questionSets[0]?.id || "");
  const [newSetName, setNewSetName] = useState("");
  const [newSetJobId, setNewSetJobId] = useState(jobs[0]?.id || 4);
  const [newSetRound, setNewSetRound] = useState("Round 1");

  const [draft, setDraft] = useState({
    text: "",
    type: "Technical",
    difficulty: "Medium",
    marks: 10,
    expected: "",
  });
  const [editingQId, setEditingQId] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const activeSet = questionSets.find((s) => s.id === activeSetId) || questionSets[0] || null;
  const activeJob = jobs.find((j) => j.id === activeSet?.jobId) || jobs[0];

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2500);
  };

  const createQuestionSet = (e) => {
    e.preventDefault();
    if (!newSetName.trim()) return;
    const id = `qs-${Date.now()}`;
    saveQuestionSet({
      id,
      name: newSetName.trim(),
      jobId: Number(newSetJobId),
      round: newSetRound,
      timeLimitMin: 30,
      questions: [],
    });
    setActiveSetId(id);
    setNewSetName("");
    notify(`Created question set "${newSetName.trim()}".`);
  };

  const saveQuestion = (e) => {
    e.preventDefault();
    if (!activeSet || !draft.text.trim()) return;
    const item = {
      id: editingQId || Date.now(),
      text: draft.text.trim(),
      type: draft.type,
      difficulty: draft.difficulty,
      marks: Number(draft.marks) || 10,
      expected: draft.expected.trim(),
    };
    const nextQuestions = editingQId
      ? activeSet.questions.map((q) => (q.id === editingQId ? item : q))
      : [...activeSet.questions, item];

    saveQuestionSet({ ...activeSet, questions: nextQuestions });
    setDraft({ text: "", type: "Technical", difficulty: "Medium", marks: 10, expected: "" });
    setEditingQId(null);
    notify(editingQId ? "Question updated." : "Question added to set.");
  };

  const generateWithAI = () => {
    if (!activeSet || !activeJob) return;
    const skills = activeJob.skills || ["Problem Solving"];
    const generated = [
      {
        id: Date.now() + 1,
        text: `Explain a core concept in ${skills[0]} and how you applied it in a real project.`,
        type: "Technical",
        difficulty: "Medium",
        marks: 10,
        expected: `Accurate explanation of ${skills[0]} fundamentals + concrete example`,
      },
      {
        id: Date.now() + 2,
        text: `Write or outline a practical solution using ${skills[1] || skills[0]} for ${activeJob.title}.`,
        type: "Practical",
        difficulty: "Hard",
        marks: 15,
        expected: "Clean structure, edge cases, and clear reasoning",
      },
      {
        id: Date.now() + 3,
        text: `Which trade-off mattered most in your recent ${activeJob.title} work?`,
        type: "Descriptive",
        difficulty: "Easy",
        marks: 10,
        expected: "Clear decision-making and reflection",
      },
    ];
    saveQuestionSet({ ...activeSet, questions: [...activeSet.questions, ...generated] });
    notify(`Generated 3 role-specific questions for ${activeJob.title} (DEMO DATA).`);
  };

  const moveQuestion = (idx, dir) => {
    if (!activeSet) return;
    const next = [...activeSet.questions];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    saveQuestionSet({ ...activeSet, questions: next });
  };

  const deleteQuestion = (qId) => {
    if (!activeSet) return;
    saveQuestionSet({ ...activeSet, questions: activeSet.questions.filter((q) => q.id !== qId) });
  };

  const totalMarks = activeSet ? activeSet.questions.reduce((s, q) => s + (Number(q.marks) || 0), 0) : 0;

  return (
    <div>
      <PageHeader
        title="Interview Questions"
        subtitle="Prepare, organize, and assign question sets for automated Screening interviews."
        action={
          activeSet && (
            <button type="button" onClick={() => setPreviewOpen(true)} className={secondaryBtn}>
              <span className="inline-flex items-center gap-1.5"><Eye size={15} /> Preview Candidate View</span>
            </button>
          )
        }
      />

      {feedback && (
        <div className="mb-4 rounded-xl bg-[#0A3323] px-4 py-2.5 text-sm font-medium text-[#F7F4D5]">
          {feedback}
        </div>
      )}

      {/* Select or Create Question Set */}
      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-bold">Active Question Set</h2>
          <select className={inputClass} value={activeSet?.id || ""} onChange={(e) => setActiveSetId(e.target.value)}>
            {questionSets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.questions.length} Qs)
              </option>
            ))}
          </select>
          {activeSet && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A3323]/75">
              <span>Assigned Job: <strong>{activeJob?.title}</strong> · {activeSet.round} · Total: <strong>{totalMarks} marks</strong></span>
              <button type="button" onClick={generateWithAI} className={secondaryBtn}>
                <span className="inline-flex items-center gap-1.5"><Sparkles size={14} className="text-[#105666]" /> Generate with AI (DEMO)</span>
              </button>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-2 text-lg font-bold">Create New Question Set</h2>
          <form onSubmit={createQuestionSet} className="grid gap-2 sm:grid-cols-3">
            <input
              className={`${inputClass} sm:col-span-3`}
              placeholder="e.g. Java Developer — Round 2"
              required
              value={newSetName}
              onChange={(e) => setNewSetName(e.target.value)}
            />
            <select className={inputClass} value={newSetJobId} onChange={(e) => setNewSetJobId(Number(e.target.value))}>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
            <select className={inputClass} value={newSetRound} onChange={(e) => setNewSetRound(e.target.value)}>
              <option>Round 1</option><option>Round 2</option><option>Final Round</option>
            </select>
            <button type="submit" className={primaryBtn}>Create Set</button>
          </form>
        </Card>
      </div>

      {/* Add / Edit Question Form */}
      {activeSet && (
        <Card className="mb-5">
          <h2 className="mb-3 text-lg font-bold">{editingQId ? "Edit Question" : "Add Question Manually"}</h2>
          <form onSubmit={saveQuestion} className="grid gap-3 md:grid-cols-4">
            <input
              className={`${inputClass} md:col-span-4`}
              placeholder="Question text (e.g. Explain OOP concepts in Java.)"
              required
              value={draft.text}
              onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            />
            <select className={inputClass} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select className={inputClass} value={draft.difficulty} onChange={(e) => setDraft({ ...draft, difficulty: e.target.value })}>
              {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
            </select>
            <input
              type="number"
              min="1"
              max="100"
              className={inputClass}
              placeholder="Marks"
              value={draft.marks}
              onChange={(e) => setDraft({ ...draft, marks: e.target.value })}
            />
            <button type="submit" className={primaryBtn}>
              <span className="inline-flex items-center gap-1"><Plus size={15} /> {editingQId ? "Update" : "Add Question"}</span>
            </button>
            <input
              className={`${inputClass} md:col-span-4`}
              placeholder="Expected answer or evaluation criteria..."
              value={draft.expected}
              onChange={(e) => setDraft({ ...draft, expected: e.target.value })}
            />
          </form>
        </Card>
      )}

      {/* Question Set Table */}
      {activeSet && (
        <Card className="overflow-x-auto p-0">
          {activeSet.questions.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#0A3323]/70">
              No questions in this set yet. Add one manually or click <strong>Generate with AI</strong>.
            </div>
          ) : (
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#0A3323]/15 bg-[#F7F4D5]/60 text-xs uppercase text-[#0A3323]/70">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Question &amp; Evaluation Criteria</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeSet.questions.map((q, idx) => (
                  <tr key={q.id} className="border-b border-[#0A3323]/10">
                    <td className="px-4 py-3 font-semibold">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{q.text}</p>
                      {q.expected && <p className="text-xs text-[#0A3323]/65">Criteria: {q.expected}</p>}
                    </td>
                    <td className="px-4 py-3"><Chip tone="info">{q.type}</Chip></td>
                    <td className="px-4 py-3"><Chip tone={q.difficulty === "Hard" ? "warn" : "good"}>{q.difficulty}</Chip></td>
                    <td className="px-4 py-3 font-bold">{q.marks}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => moveQuestion(idx, -1)} disabled={idx === 0} className="rounded p-1 hover:bg-[#F7F4D5] disabled:opacity-30 cursor-pointer"><ArrowUp size={15} /></button>
                        <button type="button" onClick={() => moveQuestion(idx, 1)} disabled={idx === activeSet.questions.length - 1} className="rounded p-1 hover:bg-[#F7F4D5] disabled:opacity-30 cursor-pointer"><ArrowDown size={15} /></button>
                        <button type="button" onClick={() => { setEditingQId(q.id); setDraft({ text: q.text, type: q.type, difficulty: q.difficulty, marks: q.marks, expected: q.expected }); }} className="rounded p-1 hover:bg-[#F7F4D5] cursor-pointer"><Pencil size={15} /></button>
                        <button type="button" onClick={() => deleteQuestion(q.id)} className="rounded p-1 text-[#e5383b] hover:bg-[#F7F4D5] cursor-pointer"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}

      {/* Candidate Interview Experience Preview Modal */}
      {previewOpen && activeSet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setPreviewOpen(false)}>
          <Card className="max-h-[85vh] w-full max-w-2xl overflow-y-auto space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#0A3323]/10 pb-3">
              <div>
                <h2 className="text-xl font-bold">Candidate Interview Preview</h2>
                <p className="text-xs text-[#0A3323]/70">{activeSet.name} · Time limit: {activeSet.timeLimitMin} mins · Total: {totalMarks} marks</p>
              </div>
              <button type="button" onClick={() => setPreviewOpen(false)} className="rounded p-1 hover:bg-black/5 cursor-pointer"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              {activeSet.questions.map((q, i) => (
                <div key={q.id} className="rounded-xl bg-[#F7F4D5]/60 p-4">
                  <div className="flex items-center justify-between text-xs text-[#105666] font-semibold">
                    <span>Question {i + 1} · {q.type} · {q.difficulty}</span>
                    <span>{q.marks} marks</span>
                  </div>
                  <p className="mt-1 font-bold text-[#0A3323]">{q.text}</p>
                  <div className="mt-2 rounded-lg border border-dashed border-[#0A3323]/20 bg-white px-3 py-2 text-xs text-[#0A3323]/55">
                    Candidate answer / voice transcript area
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
