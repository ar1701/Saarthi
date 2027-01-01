import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  Trophy,
  Flame,
  Zap,
  Target,
  MessageSquare,
  Camera,
  FileText,
  Layers,
  Award,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Performance() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch("/dashboard"), apiFetch("/quiz/history")])
      .then(([dash, quiz]) => {
        setDashboard(dash);
        setHistory(quiz.quizResults || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const profileUser = dashboard?.user || user;
  const stats = profileUser?.stats || {};
  const overview = dashboard?.overview || {};

  // Compute topic mastery across all quiz attempts (case-insensitive grouping)
  const topicMap = new Map();
  for (const q of history) {
    const rawTopic = (q.topic || "General").trim().replace(/\s+/g, " ");
    const key = rawTopic.toLowerCase();
    if (!topicMap.has(key)) {
      topicMap.set(key, { topic: rawTopic, total: 0, count: 0, best: 0 });
    }
    const entry = topicMap.get(key);
    if (entry.topic === entry.topic.toLowerCase() && rawTopic !== rawTopic.toLowerCase()) {
      entry.topic = rawTopic;
    }
    entry.total += q.score;
    entry.count += 1;
    entry.best = Math.max(entry.best, q.score);
  }
  const topics = Array.from(topicMap.values())
    .map((t) => ({ ...t, avg: Math.round(t.total / t.count) }))
    .sort((a, b) => b.avg - a.avg);

  const strengths = topics.filter((t) => t.avg >= 75);
  const needsWork = topics.filter((t) => t.avg < 75);

  const activityItems = [
    { label: "AI Chats Sent", value: stats.chatsSent || 0, icon: MessageSquare, color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/50" },
    { label: "Doubts Solved", value: stats.doubtsSolved || 0, icon: Camera, color: "text-violet-500 bg-violet-50 dark:bg-violet-950/50" },
    { label: "Quizzes Completed", value: stats.quizzesCompleted || 0, icon: Trophy, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/50" },
    { label: "Flashcards Reviewed", value: stats.flashcardsReviewed || 0, icon: Layers, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50" },
    { label: "Notes Uploaded", value: stats.notesUploaded || 0, icon: FileText, color: "text-sky-500 bg-sky-50 dark:bg-sky-950/50" },
    { label: "Badges Earned", value: profileUser?.badges?.length || 0, icon: Award, color: "text-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/50" },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-100">
              <TrendingUp className="h-4 w-4" /> Performance Analytics
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold">
              How You're Performing
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              Track your accuracy, topic mastery, consistency, and overall learning progress.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-sm">
              <div className="text-2xl font-extrabold text-amber-300">
                {overview.avgQuizScore || 0}%
              </div>
              <p className="text-xs text-indigo-100">Avg Accuracy</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-sm">
              <div className="flex items-center justify-center gap-1 text-2xl font-extrabold text-amber-300">
                <Flame className="h-5 w-5" /> {profileUser?.longestStreak || profileUser?.streak || 0}d
              </div>
              <p className="text-xs text-indigo-100">Best Streak</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-sm">
              <div className="flex items-center justify-center gap-1 text-2xl font-extrabold text-amber-300">
                <Zap className="h-5 w-5" /> {profileUser?.xp || 0}
              </div>
              <p className="text-xs text-indigo-100">Total XP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Breakdown */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activityItems.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Topic Mastery Bars */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Target className="h-5 w-5 text-indigo-500" /> Topic Mastery Breakdown
          </h2>
          <Link to="/quiz" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Take a Quiz →
          </Link>
        </div>
        {topics.length ? (
          <div className="space-y-4">
            {topics.map((t) => (
              <div key={t.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{t.topic}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Avg: <strong className="text-slate-900 dark:text-white">{t.avg}%</strong> • Best: {t.best}% • {t.count} attempt{t.count > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      t.avg >= 75 ? "bg-emerald-500" : t.avg >= 50 ? "bg-amber-400" : "bg-rose-500"
                    }`}
                    style={{ width: `${Math.max(4, t.avg)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No quiz data yet. Take a quiz to unlock your topic mastery breakdown!
          </div>
        )}
      </div>

      {/* Strengths vs Needs Work */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400 mb-3">
            <CheckCircle2 className="h-5 w-5" /> Strong Topics (≥ 75%)
          </h3>
          {strengths.length ? (
            <ul className="space-y-2">
              {strengths.map((t) => (
                <li key={t.topic} className="flex items-center justify-between rounded-xl bg-emerald-50 dark:bg-emerald-950/30 px-3.5 py-2 text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-100">{t.topic}</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{t.avg}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Score 75% or higher on a quiz to see your strengths here.</p>
          )}
        </div>

        <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-amber-700 dark:text-amber-400 mb-3">
            <AlertTriangle className="h-5 w-5" /> Focus Areas (&lt; 75%)
          </h3>
          {needsWork.length ? (
            <ul className="space-y-2">
              {needsWork.map((t) => (
                <li key={t.topic} className="flex items-center justify-between rounded-xl bg-amber-50 dark:bg-amber-950/30 px-3.5 py-2 text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-100">{t.topic}</span>
                  <span className="font-bold text-amber-700 dark:text-amber-400">{t.avg}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Nothing flagged — great job keeping your scores high!</p>
          )}
        </div>
      </div>
    </div>
  );
}
