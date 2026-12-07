/**
 * Shared Pragati AI Job Creation Assistant Service
 * One unified language-detection & normalization engine powering:
 *   1. AUTO_FILL
 *   2. GENERATE_DESCRIPTION
 *   3. POLISH_DESCRIPTION
 */

const KNOWN_SKILLS = [
  "Java", "React", "TypeScript", "JavaScript", "Tailwind", "Node.js", "MongoDB",
  "Express", "Python", "SQL", "Power BI", "Excel", "Figma", "AWS", "Next.js",
  "Spring Boot", "HTML", "CSS", "Git", "Docker", "Kubernetes", "C++", "Flutter",
];

const CITIES = [
  [/\bkolkata\b|कोलकाता|কলকাতা/i, "Kolkata"],
  [/\bbengaluru\b|\bbangalore\b|बेंगलुरु|বেঙ্গালুরু/i, "Bengaluru"],
  [/\bmumbai\b|मुंबई|মুম্বাই/i, "Mumbai"],
  [/\bpune\b|पुणे|পুনে/i, "Pune"],
  [/\bdelhi\b|\bncr\b|दिल्ली|দিল্লি/i, "Delhi NCR"],
  [/\bhyderabad\b|हैदराबाद|হায়দরাবাদ/i, "Hyderabad"],
  [/\bchennai\b|चेन्नई|চেন্নাই/i, "Chennai"],
];

export function detectLanguageEngine(text = "") {
  const s = text.trim();
  if (!s) return "English";
  if (/[\u0980-\u09FF]/.test(s)) return "Bengali";
  if (/[\u0B80-\u0BFF]/.test(s)) return "Tamil";
  if (/[\u0C00-\u0C7F]/.test(s)) return "Telugu";
  if (/[\u0A80-\u0AFF]/.test(s)) return "Gujarati";
  if (/[\u0A00-\u0A7F]/.test(s)) return "Punjabi";
  if (/[\u0900-\u097F]/.test(s)) {
    const marathiHints = ["आहे", "पाहिजे", "पगार", "वर्षे", "पुणे", "मुंबई", "काम", "नोकरी", "शिक्षण", "मला"];
    return marathiHints.some((w) => s.includes(w)) ? "Marathi" : "Hindi";
  }
  const lower = s.toLowerCase();
  if (/\b(ami|ekjon|lagbe|chai|korbo|kaaj|taka|bochor|amar|amader|dorkar)\b/.test(lower)) {
    return "Bengali (Banglish)";
  }
  if (/\b(mala|pahije|aahe|pagar|naukri pahije)\b/.test(lower)) {
    return "Marathi (Romanized)";
  }
  if (/\b(hume|mujhe|humko|chahiye|ek|kar sakte|hain|hai|kaam|naukri|saal|tankhwa|vetan|bharti|bhi)\b/.test(lower)) {
    return "Hindi / Hinglish";
  }
  return "English";
}

export function normalizeToEnglish(text = "", detectedLanguage = "English") {
  let out = text.trim();
  if (!out || detectedLanguage === "English") return out;

  const phraseMap = [
    // Whole-phrase & pronoun/verb patterns (Bengali script, Banglish, Hindi script, Hinglish, Marathi)
    [/আমি\s+একজন\s+/g, "We need a "],
    [/ami\s+ekjon\s+/gi, "We need a "],
    [/मुझे\s+एक\s+/g, "We need a "],
    [/मला\s+एक\s+/g, "We need a "],
    [/hume\s+ek\s+/gi, "We need a "],
    [/hume\s+/gi, "We need "],
    [/mujhe\s+ek\s+/gi, "We need a "],
    [/mujhe\s+/gi, "We need "],
    [/জাভা\s+ডেভেলপার/g, "Java Developer"],
    [/जावा\s+डेवलपर/g, "Java Developer"],
    [/java\s+develop(?:er|ar)|java\s+dev\b/gi, "Java Developer"],
    [/ফ্রন্টএন্ড\s+ডেভেলপার|फ्रंटएंड\s+डेवलपर/g, "Frontend Developer"],
    [/ব্যাকএন্ড\s+ডেভেলপার|बैकएंड\s+डेवलपर/g, "Backend Developer"],
    [/চাই[।.]?|লাগবে[।.]?|দরকার[।.]?/g, ""],
    [/चाहिए[।.]?/g, ""],
    [/पाहिजे[।.]?/g, ""],
    [/chahiye\.?/gi, ""],
    [/lagbe\.?/gi, ""],
    [/chai\.?/gi, ""],
    [/pahije\.?/gi, ""],
    [/fresher\s+bhi\s+apply\s+kar\s+sakte\s+hain\.?/gi, "Freshers can also apply."],
    [/location\s+hai\.?/gi, "location."],
    [/कोलकाता|কলকাতা/g, "Kolkata"],
    [/पुणे|পুনে/g, "Pune"],
    [/मुंबई|মুম্বাই/g, "Mumbai"],
    [/रिमोट|রিমোট/g, "Remote"],
    [/फ्रेशर|ফ্রেশার/g, "Fresher"],
    [/इंटर्न|ইন্টার্ন/g, "Intern"],
    [/अनुभव|অভিজ্ঞতা/g, "experience"],
    [/सैलरी|বেতন|पगार/g, "Salary"],
    [/साल|বছর|वर्षे/g, "years"],
  ];

  for (const [rx, rep] of phraseMap) {
    out = out.replace(rx, rep);
  }

  out = out.replace(/\s+/g, " ").trim();
  if (out && !/[.!?]$/.test(out)) out += ".";
  return out;
}

export function getMissingImportantFields(form = {}) {
  const checks = [
    ["title", "Job Title"],
    ["salary", "Salary Range"],
    ["location", "Job Location"],
    ["workMode", "Work Mode"],
    ["type", "Employment Type"],
    ["experience", "Experience Level"],
    ["skills", "Required Skills"],
    ["education", "Education Qualification"],
    ["deadline", "Application Deadline"],
    ["description", "Description & Requirements"],
  ];
  return checks.filter(([k]) => !String(form[k] || "").trim()).map(([, label]) => label);
}

export function runUnifiedAiAssistant({ operation, rawInput = "", existingForm = {}, variant = 0 }) {
  const sourceForLang =
    operation === "AUTO_FILL"
      ? rawInput
      : operation === "POLISH_DESCRIPTION"
      ? existingForm.description || rawInput
      : `${existingForm.title || ""} ${existingForm.skills || ""} ${rawInput}`;

  const detectedLanguage = detectLanguageEngine(sourceForLang);
  const translatedInput = normalizeToEnglish(sourceForLang, detectedLanguage);
  const warnings = [];
  const needsReview = [];

  if (operation === "AUTO_FILL") {
    const raw = rawInput.trim();
    const lower = raw.toLowerCase();
    const extracted = {};
    const confidence = {};

    if (/(?:\bjava\b|जावा|জাভা)/i.test(raw) && /(?:develop(?:er|ar)|\bdev\b|डेवलपर|ডেভেলপার)/i.test(raw)) {
      extracted.title = "Java Developer";
      extracted.skills = "Java";
      confidence.title = "high";
      confidence.skills = "high";
    } else if (/frontend|फ्रंटएंड|ফ্রন্টএন্ড/i.test(raw)) {
      extracted.title = "Frontend Developer";
      confidence.title = "high";
    } else if (/backend|बैकएंड|ব্যাকএন্ড/i.test(raw)) {
      extracted.title = "Backend Developer";
      confidence.title = "high";
    } else if (/full[\s-]?stack/i.test(raw)) {
      extracted.title = "Full-Stack Developer";
      confidence.title = "high";
    } else if (/data\s+analyst|डेटा एनालिस्ट|ডেটা অ্যানালিস্ট/i.test(raw)) {
      extracted.title = "Data Analyst";
      confidence.title = "high";
    } else if (/ui\/?ux|designer/i.test(raw)) {
      extracted.title = "UI/UX Designer";
      confidence.title = "high";
    }

    const salMatch = raw.match(/(?:salary\s*[:\-]?\s*)?(₹?\s*\d+\s*[-–to]+\s*\d+\s*(?:LPA|lpa|K|k|\/\s*month)?)/i);
    if (salMatch) {
      extracted.salary = salMatch[1].replace(/\s*to\s*/i, "–").trim();
      confidence.salary = "high";
    }

    for (const [rx, city] of CITIES) {
      if (rx.test(raw)) {
        extracted.location = city;
        confidence.location = "high";
        break;
      }
    }

    if (/remote|रिमोट|রিমোট|work from home|wfh/i.test(raw)) {
      extracted.workMode = "Remote";
      confidence.workMode = "high";
    } else if (/hybrid|हाइब्रिड/i.test(raw)) {
      extracted.workMode = "Hybrid";
      confidence.workMode = "high";
    } else if (/on-site|onsite|ऑन-साइट/i.test(raw)) {
      extracted.workMode = "On-site";
      confidence.workMode = "high";
    }

    if (/intern|इंटर्न|ইন্টার্ন/i.test(raw)) {
      extracted.type = "Internship";
      confidence.type = "high";
    } else if (/part[\s-]?time/i.test(raw)) {
      extracted.type = "Part-time";
      confidence.type = "high";
    } else if (/contract/i.test(raw)) {
      extracted.type = "Contract";
      confidence.type = "high";
    }

    if (/fresher|फ्रेशर|ফ্রেশার/i.test(raw)) {
      extracted.experience = "Fresher";
      confidence.experience = "high";
    } else if (/4\+|5\s*(?:yr|year|साल|বছর|वर्षे)|senior/i.test(raw)) {
      extracted.experience = "4+ years";
      confidence.experience = "medium";
    } else if (/2[-–]4|3\s*(?:yr|year|साल|বছর|वर्षे)/i.test(raw)) {
      extracted.experience = "2–4 years";
      confidence.experience = "medium";
    } else if (/0[-–]2|1[-–]2|1\s*(?:yr|year|साल|বছর|वर्षे)/i.test(raw)) {
      extracted.experience = "0–2 years";
      confidence.experience = "medium";
    }

    const foundSkills = KNOWN_SKILLS.filter((sk) => new RegExp(`\\b${sk.replace(/[.+]/g, "\\$&")}\\b`, "i").test(lower));
    if (foundSkills.length) {
      extracted.skills = foundSkills.join(", ");
      confidence.skills = "high";
    }

    if (/b\.?tech|bca|mca|b\.?e\.?|graduate/i.test(raw)) {
      extracted.education = /bca|b\.?tech|mca/i.test(raw) ? "B.Tech / BCA / MCA" : "Any graduate";
      confidence.education = "medium";
    }

    const mergedPreview = { ...existingForm, ...extracted };
    const missing = getMissingImportantFields(mergedPreview).filter((m) => m !== "Description & Requirements");
    if (missing.length) {
      needsReview.push(`Important details still missing: ${missing.join(", ")}. Please fill these before publishing.`);
    }

    return {
      operation: "AUTO_FILL",
      detectedLanguage,
      translatedInput,
      fields: extracted,
      confidence,
      warnings,
      needsReview,
    };
  }

  if (operation === "GENERATE_DESCRIPTION") {
    const title = existingForm.title?.trim();
    const loc = existingForm.location?.trim();
    const skills = existingForm.skills?.trim();
    const exp = existingForm.experience?.trim();
    const edu = existingForm.education?.trim();
    const sal = existingForm.salary?.trim();
    const workMode = existingForm.workMode?.trim();
    const type = existingForm.type?.trim();
    const deadline = existingForm.deadline?.trim();

    const missing = getMissingImportantFields({ ...existingForm, description: "pending" });
    if (missing.length) {
      needsReview.push(`Missing details to complete before publishing: ${missing.join(", ")}.`);
    }

    const v = variant % 3;
    const roleLabel = title || "team member";
    const contextBits = [workMode, loc, type].filter(Boolean).join(" · ");

    const intros = [
      `About the Role\nWe are looking for a ${roleLabel}${contextBits ? ` (${contextBits})` : ""}${sal ? ` offering ${sal}` : ""}.`,
      `About the Role\nJoin our team as a ${roleLabel}${contextBits ? ` based in ${contextBits}` : ""}${sal ? ` with a compensation range of ${sal}` : ""}.`,
      `About the Role\nWe are hiring a dedicated ${roleLabel}${contextBits ? ` (${contextBits})` : ""}${sal ? ` — compensation: ${sal}` : ""}.`,
    ];

    const respVariants = [
      [
        `• Deliver high-quality ${title ? `${title} ` : ""}work from planning through production`,
        "• Collaborate with team members, communicate progress clearly, and join code/work reviews",
        skills ? `• Build and maintain reliable features using ${skills}` : null,
      ],
      [
        `• Own key ${title ? `${title} ` : ""}deliverables and ship clean, maintainable solutions`,
        "• Partner across product and engineering to solve real user problems",
        skills ? `• Apply hands-on expertise in ${skills} to day-to-day execution` : null,
      ],
      [
        `• Design, implement, and test ${title ? `${title} ` : ""}modules end to end`,
        "• Share updates proactively and contribute to a supportive engineering culture",
        skills ? `• Work primarily with ${skills} in a structured workflow` : null,
      ],
    ];

    const sections = [
      intros[v],
      `Key Responsibilities\n${respVariants[v].filter(Boolean).join("\n")}`,
    ];

    if (skills) {
      const skillBullets = skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => `• ${s}`).join("\n");
      sections.push(`Required Skills\n${skillBullets}`);
    }
    if (edu) sections.push(`Qualifications\n• ${edu}`);
    if (exp) sections.push(`Experience Requirements\n• ${exp}`);
    if (deadline) sections.push(`Application Deadline\n• Apply by ${deadline}`);

    return {
      operation: "GENERATE_DESCRIPTION",
      detectedLanguage,
      translatedInput,
      generatedDescription: sections.join("\n\n"),
      confidence: { description: title && skills ? "high" : "medium" },
      warnings,
      needsReview,
    };
  }

  // OPERATION: POLISH_DESCRIPTION
  const rawDesc = (existingForm.description || rawInput || "").trim();
  if (!rawDesc) {
    return {
      operation: "POLISH_DESCRIPTION",
      detectedLanguage,
      translatedInput: "",
      polishedDescription: "",
      confidence: {},
      warnings: ["Write or paste a job description first so Pragati AI can polish it."],
      needsReview: [],
    };
  }

  const normalized = normalizeToEnglish(rawDesc, detectedLanguage);
  const lines = normalized.split(/[\n.]+/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  const v = variant % 3;
  const headings = [
    ["Role Overview", "Key Details & Requirements"],
    ["Position Summary", "Core Expectations"],
    ["About This Opportunity", "What You Will Bring"],
  ][v];

  const lead = lines[0] ? `${lines[0].charAt(0).toUpperCase() + lines[0].slice(1)}.` : normalized;
  const polished =
    lines.length <= 1
      ? `${headings[0]}\n${lead}`
      : `${headings[0]}\n${lead}\n\n${headings[1]}\n` +
        lines.slice(1).map((l) => `• ${l.charAt(0).toUpperCase() + l.slice(1)}`).join("\n");

  const missing = getMissingImportantFields(existingForm);
  if (missing.length) {
    needsReview.push(`Missing details before publishing: ${missing.join(", ")}.`);
  }

  return {
    operation: "POLISH_DESCRIPTION",
    detectedLanguage,
    translatedInput: normalized,
    polishedDescription: polished,
    confidence: { polish: "high" },
    warnings,
    needsReview,
  };
}
