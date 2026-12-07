import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Check, Languages, RotateCcw, Sparkles, Wand2, X } from "lucide-react";
import { useRecruiter } from "../../context/RecruiterContext";
import { Card, PageHeader, inputClass, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";
import { detectLanguageEngine, getMissingImportantFields, runUnifiedAiAssistant } from "../../services/aiJobAssistant";

const EXPERIENCE = [
  { label: "Fresher", minExp: 0 },
  { label: "0–2 years", minExp: 1 },
  { label: "2–4 years", minExp: 2 },
  { label: "4+ years", minExp: 4 },
];

const EMPTY = {
  title: "",
  salary: "",
  location: "",
  workMode: "Hybrid",
  type: "Full-time",
  experience: "Fresher",
  skills: "",
  education: "",
  description: "",
  deadline: "",
};

const GLOW_BTN_CSS = `
.pragati-glow-btn {
  --accent: #105666;
  --boder-radius: 4px;
  --corner-size: 10px;
  --pad: 5px;
  --transition: 0.25s;
  --easing: ease;
  position: relative;
  padding: 0.6rem 1.5rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0;
  font-family: "Times New Roman", Georgia, serif;
  font-style: italic;
  font-size: 1.15rem;
  font-weight: 700;
  color: #0A3323;
  background-color: rgba(16, 86, 102, 0.08);
  border: 1px solid rgba(16, 86, 102, 0.35);
  border-radius: var(--boder-radius);
  transition: text-shadow var(--transition) var(--easing), box-shadow var(--transition) var(--easing), background-color var(--transition) var(--easing);
}
.pragati-glow-btn::after {
  content: "";
  position: absolute;
  pointer-events: none;
  inset: -1px;
  border: 1.5px solid var(--accent);
  border-radius: inherit;
  -webkit-mask-image:
    linear-gradient(to right, #fff var(--corner-size), transparent var(--corner-size), transparent calc(100% - var(--corner-size)), #fff calc(100% - var(--corner-size))),
    linear-gradient(to bottom, #fff var(--corner-size), transparent var(--corner-size), transparent calc(100% - var(--corner-size)), #fff calc(100% - var(--corner-size)));
  mask-image:
    linear-gradient(to right, #fff var(--corner-size), transparent var(--corner-size), transparent calc(100% - var(--corner-size)), #fff calc(100% - var(--corner-size))),
    linear-gradient(to bottom, #fff var(--corner-size), transparent var(--corner-size), transparent calc(100% - var(--corner-size)), #fff calc(100% - var(--corner-size)));
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
  transition: inset var(--transition) var(--easing), border-radius var(--transition) var(--easing);
}
.pragati-glow-btn .letter {
  animation: pragati-letter-anim 2s ease infinite;
  animation-delay: calc(var(--i) * 0.08s);
  transition: color var(--transition) var(--easing);
}
.pragati-glow-btn:hover {
  background-color: rgba(16, 86, 102, 0.14);
  text-shadow: 0 0 6px rgba(16, 86, 102, 0.25);
  box-shadow: 0 0 4px 1px rgba(16, 86, 102, 0.15), 0 0 14px 0px rgba(16, 86, 102, 0.28), 0 0 28px 0px rgba(131, 153, 88, 0.25);
}
.pragati-glow-btn:hover::after { inset: calc(-1 * var(--pad) - 2px); border-radius: calc(var(--boder-radius) + var(--pad)); }
.pragati-glow-btn:hover .letter { animation: none; color: #0A3323; }
@keyframes pragati-letter-anim { 50% { color: var(--accent); } }
`;

function GlowBracketButton({ text, onClick }) {
  useEffect(() => {
    if (document.getElementById("pragati-glow-btn-styles")) return;
    const el = document.createElement("style");
    el.id = "pragati-glow-btn-styles";
    el.textContent = GLOW_BTN_CSS;
    document.head.appendChild(el);
  }, []);

  return (
    <button type="button" onClick={onClick} className="pragati-glow-btn">
      <Sparkles size={16} className="mr-2 shrink-0 text-[#105666]" />
      {text.split("").map((ch, idx) => (
        <span key={idx} className="letter" style={{ "--i": idx }}>
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </button>
  );
}

function Field({ label, requiredMark = false, children }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#0A3323]/70">
        {label} {requiredMark && <span className="text-[#e5383b]">*</span>}
      </label>
      {children}
    </div>
  );
}

export default function PostJob() {
  const { addJob } = useRecruiter();
  const navigate = useNavigate();
  const [aiOpen, setAiOpen] = useState(true);
  const [aiNotes, setAiNotes] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [aiResult, setAiResult] = useState(null);
  const [activeOp, setActiveOp] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [regenCount, setRegenCount] = useState(0);
  const [publishErrors, setPublishErrors] = useState([]);

  const detectedLang = detectLanguageEngine(aiNotes || form.description);
  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setPublishErrors([]);
  };
  const skillList = form.skills.split(",").map((s) => s.trim()).filter(Boolean);

  const runOperation = (operation, nextVariant = 0) => {
    setActiveOp(operation);
    setIsProcessing(true);
    setTimeout(() => {
      const res = runUnifiedAiAssistant({
        operation,
        rawInput: aiNotes,
        existingForm: form,
        variant: nextVariant,
      });
      setAiResult(res);
      setIsProcessing(false);
    }, 280);
  };

  const handleRegenerate = () => {
    if (!aiResult) return;
    const next = regenCount + 1;
    setRegenCount(next);
    runOperation(aiResult.operation, next);
  };

  const applyAiResult = () => {
    if (!aiResult) return;
    if (aiResult.operation === "AUTO_FILL" && aiResult.fields) {
      setForm((prev) => {
        const next = { ...prev };
        for (const [k, v] of Object.entries(aiResult.fields)) {
          if (!prev[k] || prev[k] === EMPTY[k]) next[k] = v;
        }
        return next;
      });
    } else if (aiResult.operation === "GENERATE_DESCRIPTION" && aiResult.generatedDescription) {
      setForm((prev) => ({ ...prev, description: aiResult.generatedDescription }));
    } else if (aiResult.operation === "POLISH_DESCRIPTION" && aiResult.polishedDescription) {
      setForm((prev) => ({ ...prev, description: aiResult.polishedDescription }));
    }
    setPublishErrors([]);
    setAiResult(null);
  };

  const submit = (e) => {
    e.preventDefault();
    const missing = getMissingImportantFields(form);
    if (missing.length > 0) {
      setPublishErrors(missing);
      return;
    }
    const exp = EXPERIENCE.find((x) => x.label === form.experience);
    addJob({
      ...form,
      title: form.title.trim(),
      minExp: exp ? exp.minExp : 0,
      skills: skillList,
    });
    navigate("/recruiter/dashboard/jobs");
  };

  const tabClass = (op) => {
    const isActive = activeOp === op;
    return `rounded-xl border p-3.5 text-left transition-all duration-300 cursor-pointer disabled:opacity-50 ${
      isActive
        ? "border-[#105666] bg-[#105666]/10 ring-2 ring-[#105666]/40 shadow-md scale-[1.01]"
        : "border-[#0A3323]/20 bg-white hover:border-[#105666] hover:bg-[#F7F4D5]/50"
    }`;
  };

  return (
    <div>
      <PageHeader
        title="Post a job"
        subtitle="One unified AI Job Creation Assistant powered by automatic multilingual detection."
        action={
          <GlowBracketButton
            text={aiOpen ? "Hide AI Assistant" : "Open AI Assistant"}
            onClick={() => setAiOpen((v) => !v)}
          />
        }
      />

      {aiOpen && (
        <Card className="mb-5 border border-[#105666]/30 bg-gradient-to-br from-white to-[#F7F4D5]/60">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#105666]" />
              <h2 className="text-lg font-bold text-[#0A3323]">AI Job Assistant</h2>
              <span className="rounded-full bg-[#105666]/10 px-2.5 py-0.5 text-xs font-semibold text-[#105666]">
                Multilingual
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F4D5] px-3 py-1 text-xs font-semibold text-[#0A3323] ring-1 ring-[#0A3323]/15">
              <Languages size={13} className="text-[#105666]" />
              Language detected: {detectedLang}
            </span>
          </div>

          <p className="mb-2 text-sm text-[#0A3323]/75">
            Pragati automatically detects your language and normalizes it into professional English.
          </p>

          <textarea
            className={`${inputClass} min-h-[88px]`}
            placeholder="Describe the role, key responsibilities, required skills, experience, location, and salary in your own words..."
            value={aiNotes}
            onChange={(e) => setAiNotes(e.target.value)}
          />

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <button
              type="button"
              onClick={() => { setRegenCount(0); runOperation("AUTO_FILL", 0); }}
              disabled={!aiNotes.trim()}
              className={tabClass("AUTO_FILL")}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#0A3323]">
                  <Sparkles size={15} className={`text-[#105666] ${isProcessing && activeOp === "AUTO_FILL" ? "animate-spin" : ""}`} />
                  Auto-Fill with AI
                </p>
                {activeOp === "AUTO_FILL" && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${isProcessing ? "animate-pulse bg-[#105666] text-[#F7F4D5]" : "bg-[#839958]/25 text-[#0A3323]"}`}>
                    {isProcessing ? "Extracting..." : "Active"}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#0A3323]/70">Extract details from notes &amp; populate form fields</p>
            </button>

            <button
              type="button"
              onClick={() => { setRegenCount(0); runOperation("GENERATE_DESCRIPTION", 0); }}
              className={tabClass("GENERATE_DESCRIPTION")}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#0A3323]">
                  <Wand2 size={15} className={`text-[#105666] ${isProcessing && activeOp === "GENERATE_DESCRIPTION" ? "animate-bounce" : ""}`} />
                  Use AI to Write
                </p>
                {activeOp === "GENERATE_DESCRIPTION" && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${isProcessing ? "animate-pulse bg-[#105666] text-[#F7F4D5]" : "bg-[#839958]/25 text-[#0A3323]"}`}>
                    {isProcessing ? "Writing..." : "Active"}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#0A3323]/70">Generate a full job description from form details</p>
            </button>

            <button
              type="button"
              onClick={() => { setRegenCount(0); runOperation("POLISH_DESCRIPTION", 0); }}
              disabled={!form.description.trim() && !aiNotes.trim()}
              className={tabClass("POLISH_DESCRIPTION")}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#0A3323]">
                  <RotateCcw size={15} className={`text-[#105666] ${isProcessing && activeOp === "POLISH_DESCRIPTION" ? "animate-spin" : ""}`} />
                  Polish with AI
                </p>
                {activeOp === "POLISH_DESCRIPTION" && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${isProcessing ? "animate-pulse bg-[#105666] text-[#F7F4D5]" : "bg-[#839958]/25 text-[#0A3323]"}`}>
                    {isProcessing ? "Polishing..." : "Active"}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#0A3323]/70">Translate, correct &amp; improve existing description</p>
            </button>
          </div>

          {aiResult && (
            <div className="mt-4 rounded-xl border border-[#105666]/30 bg-white p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#0A3323]">
                  Review AI Suggestion ({aiResult.operation}) · Detected: {aiResult.detectedLanguage}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={applyAiResult} className="inline-flex items-center gap-1 rounded-lg bg-[#0A3323] px-3 py-1.5 text-xs font-semibold text-[#F7F4D5] hover:bg-[#105666] cursor-pointer">
                    <Check size={14} /> Accept &amp; Apply
                  </button>
                  <button type="button" onClick={handleRegenerate} className="inline-flex items-center gap-1 rounded-lg border border-[#0A3323]/25 px-3 py-1.5 text-xs font-semibold text-[#0A3323] hover:bg-[#F7F4D5] cursor-pointer">
                    <RotateCcw size={13} /> Regenerate
                  </button>
                  <button type="button" onClick={() => setAiResult(null)} className="inline-flex items-center gap-1 rounded-lg border border-[#0A3323]/20 px-3 py-1.5 text-xs font-semibold text-[#0A3323]/70 hover:bg-[#F7F4D5] cursor-pointer">
                    <X size={13} /> Reject
                  </button>
                </div>
              </div>

              {aiResult.translatedInput && (
                <p className="mb-2 rounded-lg bg-[#F7F4D5]/70 px-3 py-2 text-xs text-[#0A3323]/80">
                  <strong>Normalized English:</strong> {aiResult.translatedInput}
                </p>
              )}

              {aiResult.operation === "AUTO_FILL" && (
                <div className="grid gap-2 text-xs sm:grid-cols-2">
                  {Object.entries(aiResult.fields || {}).map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-[#F7F4D5]/50 px-3 py-2">
                      <span className="font-semibold uppercase text-[#105666]">{k}:</span> {v}
                    </div>
                  ))}
                </div>
              )}

              {(aiResult.generatedDescription || aiResult.polishedDescription) && (
                <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-[#F7F4D5]/50 p-3 font-sans text-xs text-[#0A3323]">
                  {aiResult.generatedDescription || aiResult.polishedDescription}
                </pre>
              )}

              {[...(aiResult.warnings || []), ...(aiResult.needsReview || [])].length > 0 && (
                <div className="mt-2 rounded-lg bg-[#D3968C]/25 px-3 py-2 text-xs text-[#0A3323]">
                  {[...(aiResult.warnings || []), ...(aiResult.needsReview || [])].join(" ")}
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      <form onSubmit={submit} noValidate>
        <Card className="grid gap-4 md:grid-cols-2">
          <Field label="Job Title" requiredMark>
            <input className={inputClass} placeholder="e.g. Java Developer" value={form.title} onChange={set("title")} />
          </Field>
          <Field label="Salary Range" requiredMark>
            <input className={inputClass} placeholder="e.g. 3-5 LPA" value={form.salary} onChange={set("salary")} />
          </Field>
          <Field label="Job Location" requiredMark>
            <input className={inputClass} placeholder="e.g. Kolkata" value={form.location} onChange={set("location")} />
          </Field>
          <Field label="Work Mode" requiredMark>
            <select className={inputClass} value={form.workMode} onChange={set("workMode")}>
              <option>On-site</option><option>Hybrid</option><option>Remote</option>
            </select>
          </Field>
          <Field label="Employment Type" requiredMark>
            <select className={inputClass} value={form.type} onChange={set("type")}>
              <option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option>
            </select>
          </Field>
          <Field label="Experience Level" requiredMark>
            <select className={inputClass} value={form.experience} onChange={set("experience")}>
              {EXPERIENCE.map((x) => <option key={x.label}>{x.label}</option>)}
            </select>
          </Field>
          <Field label="Required Skills (comma-separated)" requiredMark>
            <input className={inputClass} placeholder="e.g. Java, Spring Boot, SQL" value={form.skills} onChange={set("skills")} />
          </Field>
          <Field label="Education Qualification" requiredMark>
            <input className={inputClass} placeholder="e.g. B.Tech / BCA" value={form.education} onChange={set("education")} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Application Deadline" requiredMark>
              <input className={inputClass} type="date" value={form.deadline} onChange={set("deadline")} />
            </Field>
          </div>
          <div className="md:col-span-2">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-[#0A3323]/70">
                Description &amp; Requirements <span className="text-[#e5383b]">*</span>
              </label>
              <button
                type="button"
                onClick={() => { setRegenCount(0); runOperation("POLISH_DESCRIPTION", 0); }}
                disabled={!form.description.trim()}
                className={secondaryBtn}
              >
                Polish with AI
              </button>
            </div>
            <textarea
              className={`${inputClass} min-h-[170px]`}
              placeholder="Write job details or use the AI Job Assistant above"
              value={form.description}
              onChange={set("description")}
            />
          </div>
        </Card>

        {publishErrors.length > 0 && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#e5383b]/40 bg-[#e5383b]/10 px-4 py-3 text-sm text-[#0A3323]">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#e5383b]" />
            <div>
              <p className="font-bold">Cannot publish yet — please fill all required details:</p>
              <p className="text-xs text-[#0A3323]/80">{publishErrors.join(", ")}</p>
            </div>
          </div>
        )}

        <button type="submit" className={`${primaryBtn} mt-4`}>Publish job</button>
      </form>
    </div>
  );
}
