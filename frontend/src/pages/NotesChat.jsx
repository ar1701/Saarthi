import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Upload, FileText, Trash2, Sparkles, MessageSquare, Loader2 } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";
import MarkdownRenderer from "../components/MarkdownRenderer";
import LanguageSelect from "../components/LanguageSelect";

export default function NotesChat() {
  const { user, applyReward } = useAuth();
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [summarizingId, setSummarizingId] = useState(null);
  const [activeSummary, setActiveSummary] = useState(null);
  const [language, setLanguage] = useState(user?.preferredLanguage || "English");
  const [error, setError] = useState("");

  const loadDocs = async () => {
    try {
      const data = await apiFetch("/documents");
      setDocs(data.documents || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const data = await apiFetch("/documents/upload", { method: "POST", body: formData });
      applyReward(data.reward);
      loadDocs();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSummarize = async (doc) => {
    setSummarizingId(doc._id);
    setError("");
    try {
      const data = await apiFetch(`/documents/${doc._id}/summarize`, {
        method: "POST",
        body: { language },
      });
      setActiveSummary({ title: doc.title, content: data.summary });
      applyReward(data.reward);
      loadDocs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSummarizingId(null);
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/documents/${id}`, { method: "DELETE" });
    setDocs((prev) => prev.filter((d) => d._id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Chat with Your Notes / PDFs</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Upload PDF, TXT, or Markdown notes to summarize, chat with them, or turn them into quizzes & flashcards.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSelect value={language} onChange={setLanguage} />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? "Processing..." : "Upload Notes"}
            <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" onChange={handleUpload} className="hidden" />
          </label>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-3">
          {docs.map((doc) => (
            <div key={doc._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 text-sm truncate">{doc.title}</h3>
                    <p className="text-xs text-slate-500">
                      {doc.pageCount} pg • {(doc.charCount / 1000).toFixed(1)}k chars
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(doc._id)}
                  className="rounded p-1 text-slate-400 hover:text-rose-600"
                  title="Delete note"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/chat?doc=${doc._id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Chat
                </Link>
                <button
                  onClick={() => handleSummarize(doc)}
                  disabled={summarizingId === doc._id}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  {summarizingId === doc._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Summarize
                </button>
                <Link
                  to={`/quiz?doc=${doc._id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                >
                  Quiz
                </Link>
                <Link
                  to={`/flashcards?doc=${doc._id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                >
                  Flashcards
                </Link>
              </div>
            </div>
          ))}
          {!docs.length && (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No notes uploaded yet. Click <strong>Upload Notes</strong> to add a PDF or TXT file.
            </div>
          )}
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h2 className="font-bold text-slate-900 dark:text-white mb-3">
            {activeSummary ? `Summary: ${activeSummary.title}` : "Note Summary"}
          </h2>
          {activeSummary ? (
            <MarkdownRenderer content={activeSummary.content} />
          ) : (
            <div className="py-16 text-center text-sm text-slate-400">
              Select a document and click <strong>Summarize</strong> to generate exam-ready notes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
