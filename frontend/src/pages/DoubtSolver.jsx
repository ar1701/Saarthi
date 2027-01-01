import React, { useState } from "react";
import { Upload, Camera, Loader2, CheckCircle2 } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";
import MarkdownRenderer from "../components/MarkdownRenderer";
import LanguageSelect from "../components/LanguageSelect";
import { VoiceInputButton, SpeakButton } from "../components/VoiceControls";

export default function DoubtSolver() {
  const { user, applyReward } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState(user?.preferredLanguage || "English");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const onFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult("");
    setSaved(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setError("");
    setResult("");
    setSaved(false);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("prompt", prompt);
      formData.append("language", language);
      const data = await apiFetch("/ai/doubt", { method: "POST", body: formData });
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
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Visual Doubt Solver</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Upload a photo of your textbook or homework problem (processed strictly in memory).
          </p>
        </div>
        <LanguageSelect value={language} onChange={setLanguage} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-6 cursor-pointer hover:border-indigo-400 transition">
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-64 rounded-xl object-contain" />
            ) : (
              <div className="text-center space-y-2 py-8">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Click to upload problem image</p>
                <p className="text-xs text-slate-500">JPEG, PNG, or WebP up to 5 MB</p>
              </div>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChange} className="hidden" />
          </label>

          <div className="flex items-center gap-2">
            <VoiceInputButton
              language={language}
              onTranscript={(text) => setPrompt((p) => (p ? `${p} ${text}` : text))}
            />
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Optional: specify what you're stuck on..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!file || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            {loading ? "Analyzing image..." : "Solve Step by Step"}
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-slate-900 dark:text-white">AI Solution</h2>
            {result && (
              <div className="flex items-center gap-2">
                {saved && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                  </span>
                )}
                <SpeakButton text={result} language={language} />
              </div>
            )}
          </div>
          {result ? (
            <div className="overflow-y-auto max-h-[500px] pr-1">
              <MarkdownRenderer content={result} />
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400 py-16">
              Your step-by-step explanation will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
