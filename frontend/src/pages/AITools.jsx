import React, { useState } from "react";
import { Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";
import MarkdownRenderer from "../components/MarkdownRenderer";
import LanguageSelect from "../components/LanguageSelect";

const TABS = [
  { id: "syllabus", label: "Syllabus (NEP 2020)" },
  { id: "essay", label: "Essay Writer" },
  { id: "code", label: "Code Explainer" },
  { id: "study-plan", label: "Study Planner" },
  { id: "ask", label: "Quick Ask" },
];

export default function AITools() {
  const { user, applyReward } = useAuth();
  const [tab, setTab] = useState("syllabus");
  const [language, setLanguage] = useState(user?.preferredLanguage || "English");
  const [form, setForm] = useState({
    std: "Class 10",
    subject: "",
    topic: "",
    essayType: "argumentative",
    length: "500",
    code: "",
    progLang: "javascript",
    subjects: "",
    hours: "3",
    days: "6",
    goals: "",
    question: "",
  });
  const [result, setResult] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult("");
    setSaved(false);
    try {
      let data;
      if (tab === "syllabus") {
        data = await apiFetch("/ai/syllabus", {
          method: "POST",
          body: { std: form.std, subject: form.subject, language },
        });
      } else if (tab === "essay") {
        data = await apiFetch("/ai/essay", {
          method: "POST",
          body: { topic: form.topic, type: form.essayType, length: form.length, language },
        });
      } else if (tab === "code") {
        data = await apiFetch("/ai/code-explain", {
          method: "POST",
          body: { code: form.code, language: form.progLang, responseLanguage: language },
        });
      } else if (tab === "study-plan") {
        data = await apiFetch("/ai/study-plan", {
          method: "POST",
          body: {
            subjects: form.subjects,
            hours: form.hours,
            days: form.days,
            goals: form.goals,
            language,
          },
        });
      } else {
        data = await apiFetch("/ai/ask", {
          method: "POST",
          body: { question: form.question, language },
        });
      }
      setResult(data.result);
      setSaved(Boolean(data.savedItem));
      applyReward(data.reward);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">AI Study Tools Suite</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Everything you generate is automatically saved to your Library.</p>
        </div>
        <LanguageSelect value={language} onChange={setLanguage} />
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id);
              setResult("");
              setError("");
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === t.id
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
          {tab === "syllabus" && (
            <>
              <input value={form.std} onChange={setField("std")} required placeholder="Grade / Class (e.g. Class 10)" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              <input value={form.subject} onChange={setField("subject")} required placeholder="Subject (e.g. Physics)" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            </>
          )}
          {tab === "essay" && (
            <>
              <input value={form.topic} onChange={setField("topic")} required placeholder="Essay topic" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.essayType} onChange={setField("essayType")} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
                  <option value="argumentative">Argumentative</option>
                  <option value="persuasive">Persuasive</option>
                  <option value="analytical">Analytical</option>
                  <option value="narrative">Narrative</option>
                  <option value="expository">Expository</option>
                </select>
                <select value={form.length} onChange={setField("length")} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
                  <option value="300">~300 words</option>
                  <option value="500">~500 words</option>
                  <option value="800">~800 words</option>
                  <option value="1200">~1200 words</option>
                </select>
              </div>
            </>
          )}
          {tab === "code" && (
            <>
              <select value={form.progLang} onChange={setField("progLang")} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
                {["javascript", "python", "java", "cpp", "c", "typescript", "sql"].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <textarea
                value={form.code}
                onChange={setField("code")}
                required
                rows={8}
                placeholder="Paste your code here..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono"
              />
            </>
          )}
          {tab === "study-plan" && (
            <>
              <input value={form.subjects} onChange={setField("subjects")} required placeholder="Subjects (e.g. Maths, Physics, CS)" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input value={form.hours} onChange={setField("hours")} type="number" min="1" max="16" placeholder="Hours/day" className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
                <input value={form.days} onChange={setField("days")} type="number" min="1" max="7" placeholder="Days/week" className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              </div>
              <textarea value={form.goals} onChange={setField("goals")} rows={3} placeholder="Learning goals / exam date..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            </>
          )}
          {tab === "ask" && (
            <textarea value={form.question} onChange={setField("question")} required rows={5} placeholder="Ask any academic question..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
          )}

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Generating..." : "Generate"}
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-slate-900 dark:text-white">Result</h2>
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> Saved to Library
              </span>
            )}
          </div>
          {result ? (
            <div className="overflow-y-auto max-h-[520px] pr-1">
              <MarkdownRenderer content={result} />
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400 py-16">
              Your generated content will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
