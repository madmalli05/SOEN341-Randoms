// Regenerates the synthetic resume fixtures used by test/resume-feedback.test.ts (US-13). All content is made up.
// Run from the repository root: node server/test/fixtures/make-resume-fixtures.mjs server/test/fixtures
import { Buffer } from "node:buffer";
import { writeFileSync, mkdirSync } from "node:fs";
import process from "node:process";
import { join } from "node:path";
import JSZip from "jszip";

const out = process.argv[2];
mkdirSync(out, { recursive: true });

const lines = [
  "Jordan Example",
  "jordan.example@example.com | 514-555-0199 | linkedin.com/in/jordan-example",
  "1455 De Maisonneuve Blvd, Montreal, QC H3G 1M8",
  "Summary",
  "Software engineering student focused on web applications and databases.",
  "Experience",
  "Teaching assistant, Concordia University, 2025",
  "Helped students with programming labs.",
  "Built a course scheduling tool in TypeScript used by 40 students.",
  "Skills",
  "TypeScript, React, PostgreSQL, Git"
];

// Minimal single-page PDF with one text line per row; byte offsets in the xref table are computed exactly.
const esc = s => s.replace(/[\\()]/g, m => "\\" + m);
const stream = ["BT", "/F1 11 Tf", "14 TL", "50 760 Td", ...lines.map(l => `(${esc(l)}) Tj T*`), "ET"].join("\n");
const objects = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
  `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
];
let pdf = "%PDF-1.4\n";
const offsets = [];
objects.forEach((body, i) => { offsets.push(Buffer.byteLength(pdf)); pdf += `${i + 1} 0 obj\n${body}\nendobj\n`; });
const xref = Buffer.byteLength(pdf);
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` + offsets.map(o => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
writeFileSync(join(out, "synthetic-resume.pdf"), pdf, "latin1");

// Minimal DOCX: one paragraph per row.
const xmlEsc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const zip = new JSZip();
zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
zip.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${lines.map(l => `<w:p><w:r><w:t xml:space="preserve">${xmlEsc(l)}</w:t></w:r></w:p>`).join("")}</w:body></w:document>`);
zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", date: new Date("2026-01-01T00:00:00Z") })
  .then(buffer => writeFileSync(join(out, "synthetic-resume.docx"), buffer));
