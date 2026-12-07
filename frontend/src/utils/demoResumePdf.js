/**
 * Generates a valid, self-contained PDF Blob for the fictional DEMO DATA resume
 * (Pragati_Demo_Java_Developer_Resume.pdf) so View Resume & Download Resume
 * work end-to-end without requiring external file hosting.
 */

export function createDemoResumePdfBlob() {
  const lines = [
    "PRAGATI DEMO DATA - FICTIONAL RESUME FOR UI TESTING",
    "================================================================",
    "Aarav Sharma",
    "Junior Java Developer | Fresher",
    "Email: aarav.sharma.demo@pragati.test | Location: Kolkata, India",
    "",
    "EDUCATION",
    "Bachelor of Computer Applications (BCA)",
    "",
    "TECHNICAL SKILLS",
    "Java, OOP, SQL, MySQL, HTML, CSS, JavaScript",
    "",
    "PROJECTS",
    "1. Student Placement Tracker - Java + MySQL CRUD console & web tool",
    "2. Responsive Portfolio Site - HTML, CSS, JavaScript",
    "",
    "NOTE: This is fictional DEMO DATA for development and testing only.",
  ];

  const escaped = lines.map((line, i) => {
    const safe = line.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    const y = 760 - i * 20;
    return `BT /F1 ${i === 0 ? 10 : i === 2 ? 16 : 11} Tf 50 ${y} Td (${safe}) Tj ET`;
  });

  const streamContent = escaped.join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${streamContent.length} >> stream\n${streamContent}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + "\n";
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function formatBytes(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
