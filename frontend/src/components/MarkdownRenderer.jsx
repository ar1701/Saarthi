import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

/**
 * Normalize LLM math delimiters so remark-math + KaTeX always render cleanly:
 *  - \[ ... \]  ->  $$ ... $$
 *  - \( ... \)  ->  $ ... $
 *  - Bare [ ... ] lines containing LaTeX/math -> $$ ... $$
 *  - Bare ( ... ) containing '=' or '\frac' / '^' etc. -> $ ... $
 * Code blocks (`...` and ```...```) are left untouched.
 */
function normalizeMath(raw = "") {
  if (!raw) return "";

  const segments = raw.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((seg, i) => {
      // Odd indices are code blocks / inline code
      if (i % 2 === 1) return seg;

      let text = seg;
      // Standard LaTeX display math: \[ ... \]
      text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, expr) => `\n\n$$\n${expr.trim()}\n$$\n\n`);
      // Standard LaTeX inline math: \( ... \)
      text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_, expr) => `$${expr.trim()}$`);

      // Fallback for LLMs/markdown stripping backslashes from \[ ... \]:
      // e.g. "[ x = -\frac{b}{2a} ]" or "[ [4, \infty) ]"
      text = text.replace(/\[\s*([^\[\]]*(?:\\[a-zA-Z]+|=|\^|\infty)[^\[\]]*)\s*\]/g, (_, expr) => {
        if (expr.includes("](")) return `[${expr}]`;
        return `\n\n$$\n${expr.trim()}\n$$\n\n`;
      });

      // Fallback for bare "( f(x) = x^2 - 6x + 13 )" / "( a > 0 )" style math
      text = text.replace(/\(\s+([^()\n]*(?:=|\\[a-zA-Z]+|\^|≥|≤|>|<)[^()\n]*)\s+\)/g, (_, expr) => {
        return `$${expr.trim()}$`;
      });

      return text;
    })
    .join("");
}

export default function MarkdownRenderer({ content, className = "" }) {
  const normalized = normalizeMath(content);
  return (
    <div className={`markdown-body text-slate-800 dark:text-slate-100 ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
