import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Flame,
  Zap,
  Trophy,
  Layers,
  Bookmark,
  FileText,
  MessageSquare,
  Camera,
  AlertTriangle,
  Award,
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  Target,
} from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/dashboard")
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-6 text-rose-700 dark:text-rose-300">
        {error}
      </div>
    );
  }

  const overview = data?.overview || {};
  const profileUser = data?.user || user;
  const stats = profileUser?.stats || {};

  const quests = [
    {
      label: "Send an AI Tutor message",
      xp: "+8 XP",
      done: (stats.chatsSent || 0) >= 1,
      to: "/chat",
    },
    {
      label: "Solve a visual doubt",
      xp: "+20 XP",
      done: (stats.doubtsSolved || 0) >= 1,
      to: "/doubts",
    },
    {
      label: "Complete a quiz or exam",
      xp: "+20-60 XP",
      done: (stats.quizzesCompleted || 0) >= 1,
      to: "/quiz",
    },
    {
      label: "Upload a PDF / study note",
      xp: "+15 XP",
      done: (stats.notesUploaded || 0) >= 1,
      to: "/notes",
    },
  ];
  const questsDone = quests.filter((q) => q.done).length;

  return (
    <div className="space-y-6">
      {/* Gamified Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              Level {profileUser?.level || 1} Scholar
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Welcome back, {profileUser?.displayName || profileUser?.username}!
            </h1>
            <div className="flex items-center gap-3 pt-1 max-w-sm">
              <div className="h-2.5 flex-1 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-700"
                  style={{ width: `${Math.min(100, ((profileUser?.levelProgress || 0) / 200) * 100)}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-indigo-100 whitespace-nowrap">
                {profileUser?.levelProgress || 0} / 200 XP
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-sm">
              <div className="flex items-center justify-center gap-1 text-amber-300 font-extrabold text-xl">
                <Flame className="h-5 w-5" /> {profileUser?.streak || 0}
              </div>
              <p className="text-xs text-indigo-100">Day Streak</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-sm">
              <div className="flex items-center justify-center gap-1 text-amber-300 font-extrabold text-xl">
                <Zap className="h-5 w-5" /> {profileUser?.xp || 0}
              </div>
              <p className="text-xs text-indigo-100">Total XP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Avg Quiz Score", value: `${overview.avgQuizScore || 0}%`, sub: `${overview.quizzesTaken || 0} quizzes taken`, icon: Trophy, color: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400", to: "/quiz" },
          { label: "Due Flashcards", value: overview.dueCards || 0, sub: `${overview.totalCards || 0} total cards`, icon: Layers, color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400", to: "/flashcards" },
          { label: "Saved Library", value: overview.savedItems || 0, sub: "Notes, essays & plans", icon: Bookmark, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400", to: "/library" },
          { label: "Uploaded Notes", value: overview.documentsUploaded || 0, sub: "PDFs ready to chat", icon: FileText, color: "text-violet-600 bg-violet-50 dark:bg-violet-950/40 dark:text-violet-400", to: "/notes" },
        ].map(({ label, value, sub, icon: Icon, color, to }) => (
          <Link
            key={label}
            to={to}
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
          >
            <div className={`inline-flex rounded-xl p-2.5 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Quests + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Target className="h-5 w-5 text-indigo-500" />
              Study Milestones
            </h2>
            <span className="rounded-full bg-indigo-50 dark:bg-indigo-950 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              {questsDone} / {quests.length} complete
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {quests.map((q) => (
              <Link
                key={q.label}
                to={q.to}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition ${
                  q.done
                    ? "border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300"
                    : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:border-indigo-400"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  {q.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                  {q.label}
                </span>
                <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 shrink-0">
                  {q.xp}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Weak Topics */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Weak Topics
          </h2>
          {data?.weakTopics?.length ? (
            <ul className="mt-4 space-y-2.5">
              {data.weakTopics.map((t) => (
                <li key={t.topic} className="flex items-center justify-between rounded-xl bg-amber-50 dark:bg-amber-950/30 px-3.5 py-2.5 text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2">{t.topic}</span>
                  <span className="font-bold text-amber-700 dark:text-amber-400 shrink-0">{t.avgScore}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              No weak topics flagged yet — keep practicing to track your mastery!
            </p>
          )}
        </div>
      </div>

      {/* Quick Launch */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: "/chat", label: "Start AI Chat", icon: MessageSquare },
          { to: "/doubts", label: "Snap a Doubt", icon: Camera },
          { to: "/notes", label: "Upload PDF Notes", icon: FileText },
          { to: "/quiz", label: "Take Exam Quiz", icon: Trophy },
        ].map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-sm hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 text-indigo-500" />
              {label}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quiz Score Trend */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Quiz Performance</h2>
          {data?.quizTrend?.length ? (
            <div className="mt-6 flex items-end gap-3 h-40">
              {data.quizTrend.map((q) => (
                <div key={q.id} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{q.score}%</span>
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      q.score >= 75 ? "bg-emerald-500" : q.score >= 50 ? "bg-amber-400" : "bg-rose-400"
                    }`}
                    style={{ height: `${Math.max(8, q.score)}%` }}
                    title={`${q.topic}: ${q.score}% (${q.mode})`}
                  />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-full">{q.topic}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Complete your first quiz to see your score trend chart here.
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white mb-4">
            <Award className="h-5 w-5 text-indigo-500" />
            Earned Badges
          </h2>
          {profileUser?.badges?.length ? (
            <div className="flex flex-wrap gap-2">
              {profileUser.badges.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
                >
                  <Award className="h-3.5 w-3.5" /> {b}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Start chatting, solving doubts, uploading notes, or taking quizzes to unlock badges!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
