const pdfParse = require("pdf-parse");

const MAX_EXTRACTED_CHARS = 80000;

async function extractTextFromBuffer(file) {
  const mime = file.mimetype || "";
  const lower = (file.originalname || "").toLowerCase();

  if (mime === "application/pdf" || lower.endsWith(".pdf")) {
    const data = await pdfParse(file.buffer);
    const cleaned = (data.text || "").replace(/\s+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    return {
      text: cleaned.slice(0, MAX_EXTRACTED_CHARS),
      pageCount: data.numpages || 1,
    };
  }

  const raw = file.buffer.toString("utf-8").trim();
  return {
    text: raw.slice(0, MAX_EXTRACTED_CHARS),
    pageCount: 1,
  };
}

function selectRelevantChunks(fullText, query = "", maxChars = 12000) {
  if (!fullText) return "";
  if (fullText.length <= maxChars) return fullText;

  const chunkSize = 1200;
  const overlap = 150;
  const chunks = [];
  for (let i = 0; i < fullText.length; i += chunkSize - overlap) {
    chunks.push(fullText.slice(i, i + chunkSize));
  }

  if (!query.trim()) {
    return chunks.slice(0, 8).join("\n\n---\n\n").slice(0, maxChars);
  }

  const terms = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const scored = chunks.map((chunk, idx) => {
    const lower = chunk.toLowerCase();
    let score = 0;
    for (const term of terms) {
      const hits = lower.split(term).length - 1;
      score += hits;
    }
    return { chunk, idx, score };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const picked = [];
  let total = 0;
  for (const item of scored) {
    if (total + item.chunk.length > maxChars) break;
    picked.push(item);
    total += item.chunk.length;
  }

  picked.sort((a, b) => a.idx - b.idx);
  return picked.map((p) => p.chunk).join("\n\n---\n\n");
}

module.exports = { extractTextFromBuffer, selectRelevantChunks };
