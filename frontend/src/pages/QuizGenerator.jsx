import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Trophy, Clock, CheckCircle2, XCircle, Loader2, History, Eye } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";
import LanguageSelect from "../components/LanguageSelect";

export default function QuizGenerator() {
  const { user, applyReward } = useAuth();
  const [searchParams] = useSearchParams();
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState(5);
  const [mode, setMode] = useState("practice"); // practice | exam
  const [language, setLanguage] = useState(user?.preferredLanguage || "English");
  const [documents, setDocuments] = useState([]);
  const [documentId, setDocumentId] = useState(searchParams.get("doc") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Active quiz / review
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const data = await apiFetch("/quiz/history");
      setHistory(data.quizResults || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadHistory();
    apiFetch("/documents")
      .then((d) => setDocuments(d.documents || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!quiz || result) return;
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [quiz, result]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setQuiz(null);
    setAnswers({});
    setResult(null);
    setElapsed(0);
    try {
      const data = await apiFetch("/quiz/generate", {
        method: "POST",
        body: { topic, difficulty, type: "mcq", count, language, documentId: documentId || null },
      });
      setQuiz(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    const formatted = quiz.quiz.questions.map((q, idx) => ({
      question: q.question,
      userAnswer: answers[idx] || "",
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    }));
    try {
      const data = await apiFetch("/quiz/submit", {
        method: "POST",
        body: {
          topic: quiz.topic,
          difficulty: quiz.difficulty,
          type: quiz.type,
          mode,
          answers: formatted,
          timeTaken: elapsed,
        },
      });
      setResult(data.result);
      applyReward(data.reward);
      loadHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Quiz & Timed Exam Mode
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Test your mastery on any topic or uploaded notes and earn XP towards your streak.
          </p>
        </div>
        <LanguageSelect value={language} onChange={setLanguage} />
      </div>

      {/* Config Form */}
      {!quiz && !result && (
        <form
          onSubmit={handleGenerate}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4"
        >
          <div className="grid gap-3 md:grid-cols-4">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required={!documentId}
              placeholder="Topic (e.g. Data Structures)"
              className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {[5, 8, 10, 15].map((n) => (
                <option key={n} value={n}>{n} questions</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMode("practice")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  mode === "practice"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Practice Mode
              </button>
              <button
                type="button"
                onClick={() => setMode("exam")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  mode === "exam"
                    ? "bg-rose-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Timed Exam Mode (+10 XP)
              </button>
              {documents.length > 0 && (
                <select
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
                >
                  <option value="">From topic</option>
                  {documents.map((d) => (
                    <option key={d._id} value={d._id}>From notes: {d.title}</option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trophy className="h-4 w-4" />}
              {loading ? "Generating..." : "Start Quiz"}
            </button>
          </div>
          {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        </form>
      )}

      {/* Active Quiz */}
      {quiz && !result && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-3 shadow-sm">
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">{quiz.topic}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                {quiz.difficulty} • {mode} mode
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-sm font-bold text-indigo-700 dark:text-indigo-300">
              <Clock className="h-4 w-4" /> {formatTime(elapsed)}
            </div>
          </div>

          {quiz.quiz.questions.map((q, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
            >
              <p className="font-semibold text-slate-900 dark:text-white">
                {idx + 1}. {q.question}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const letter = ["A", "B", "C", "D"][optIdx];
                  const selected = answers[idx] === letter;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [idx]: letter }))}
                      className={`rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                        selected
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold"
                          : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="font-bold mr-2">{letter}.</span>
                      {opt.replace(/^[A-D]\.\s*/, "")}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setQuiz(null)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Submit Answers
            </button>
          </div>
        </div>
      )}

      {/* Results / History Review */}
      {result && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-8 text-center text-white shadow-md">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-200">
              {result.topic || "Quiz Review"}
            </p>
            <p className="mt-2 text-5xl font-extrabold">{result.score}%</p>
            <p className="mt-1 text-indigo-100">
              {result.correctAnswers} / {result.totalQuestions} correct in {formatTime(result.timeTaken || 0)}
            </p>
            <button
              onClick={() => {
                setQuiz(null);
                setResult(null);
              }}
              className="mt-5 rounded-xl bg-white px-5 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
            >
              Back to Quizzes
            </button>
          </div>

          <div className="space-y-3">
            {(result.userAnswers || []).map((a, i) => (
              <div
                key={i}
                className={`rounded-2xl border p-4 ${
                  a.isCorrect
                    ? "border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30"
                    : "border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/30"
                }`}
              >
                <div className="flex items-start gap-2">
                  {a.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div className="text-sm space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-white">{a.question}</p>
                    <p className="text-slate-700 dark:text-slate-200">
                      Your answer: <strong>{a.userAnswer || "Skipped"}</strong> • Correct:{" "}
                      <strong>{a.correctAnswer}</strong>
                    </p>
                    {a.explanation && (
                      <p className="text-slate-600 dark:text-slate-300 text-xs">{a.explanation}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && !quiz && !result && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white mb-4">
            <History className="h-5 w-5 text-indigo-500" /> Recent Attempts
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="pb-2">Topic</th>
                  <th className="pb-2">Mode</th>
                  <th className="pb-2">Score</th>
                  <th className="pb-2">Time</th>
                  <th className="pb-2 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((h) => (
                  <tr key={h._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="py-2.5 font-medium text-slate-800 dark:text-slate-100">{h.topic}</td>
                    <td className="py-2.5 capitalize text-slate-500 dark:text-slate-400">{h.mode}</td>
                    <td className="py-2.5 font-bold text-indigo-600 dark:text-indigo-400">{h.score}%</td>
                    <td className="py-2.5 text-slate-500 dark:text-slate-400">{formatTime(h.timeTaken || 0)}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setResult(h)}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
