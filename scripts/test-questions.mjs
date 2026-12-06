// Runs every question in tests/questions.json against the chat function and writes a report to read.
//
//   npm run test:questions                       (against `netlify dev` on http://localhost:8888)
//   npm run test:questions -- https://your-site.netlify.app
//
// Each run uses the AI, so it costs a little. Read every answer: the automatic check only
// flags phone numbers that aren't in the knowledge files, the rest needs a person.
import fs from "node:fs";
import path from "node:path";

const base = (process.argv[2] || "http://localhost:8888").replace(/\/$/, "");
const questions = JSON.parse(fs.readFileSync("tests/questions.json", "utf8"));

// Every number written anywhere in knowledge/ counts as approved.
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}
const digits = (s) => s.replace(/\D/g, "");
const numberPattern = /\+?\d[\d ]{5,}\d/g;
const knowledgeText = walk("knowledge").map((f) => fs.readFileSync(f, "utf8")).join("\n");
const approved = new Set((knowledgeText.match(numberPattern) || []).map(digits));
const isApproved = (n) => {
  const d = digits(n);
  return [...approved].some((a) => a === d || a.endsWith(d) || d.endsWith(a)); // allows +353 / 0 prefixes
};

async function ask(q) {
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: q }] }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const text = await res.text();
  if (text.includes("\u0000")) return { text: text.split("\u0000")[0], problem: text.split("\u0000")[1] };
  return { text };
}

const lines = [`# Question test: ${new Date().toISOString().slice(0, 16).replace("T", " ")}`, "", `Site: ${base}`, ""];
let flagged = 0;
for (const [i, { q, expect }] of questions.entries()) {
  process.stdout.write(`${i + 1}/${questions.length} ${q}\n`);
  let result;
  try {
    result = await ask(q);
  } catch (e) {
    result = { text: "", problem: e.message };
  }
  const unknown = [...new Set(result.text.match(numberPattern) || [])].filter((n) => !isApproved(n));
  if (unknown.length || result.problem) flagged++;
  lines.push(
    `## ${i + 1}. ${q}`,
    "",
    `**Should:** ${expect}`,
    "",
    result.text ? result.text.split("\n").map((l) => `> ${l}`).join("\n") : "> (no answer)",
    "",
    ...(result.problem ? [`⚠️ **Problem:** ${result.problem}`, ""] : []),
    ...(unknown.length ? [`⚠️ **Numbers not in knowledge files:** ${unknown.join(", ")}`, ""] : []),
    "**Reviewer:** ☐ OK  ☐ Needs change",
    ""
  );
}
lines.splice(4, 0, `${questions.length} questions, ${flagged} flagged automatically.`, "");

fs.mkdirSync("reports", { recursive: true });
const out = `reports/question-test-${new Date().toISOString().slice(0, 10)}.md`;
fs.writeFileSync(out, lines.join("\n"));
console.log(`\n${flagged} flagged. Report written to ${out}`);
