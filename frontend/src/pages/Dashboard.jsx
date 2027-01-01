import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  Rocket,
} from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";

const CHALLENGES = [
  { text: "Solve 1 tough math or physics doubt using Snap & Solve!", to: "/doubts" },
  { text: "Beat your best score in a Timed Quiz Arena match!", to: "/quiz" },
  { text: "Upload a chapter PDF and turn it into flashcards!", to: "/notes" },
  { text: "Ask AI Study Buddy to explain a hard topic like you're 10!", to: "/chat" },
];

function getTodayDateKey() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acceptingMission, setAcceptingMission] = useState(false);

  useEffect(() => {
    const dateKey = getTodayDateKey();
    apiFetch(`/dashboard?dateKey=${dateKey}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-pop border-rose-300 bg-rose-50 dark:bg-rose-950/40 p-6 text-rose-700 dark:text-rose-300">
        {error}
      </div>
    );
  }

  const overview = data?.overview || {};
  const profileUser = data?.user || user;
  const stats = profileUser?.stats || {};
  const dailyChallenge = CHALLENGES[new Date().getDay() % CHALLENGES.length];
  const missionAccepted = Boolean(data?.dailyMission?.accepted);

  const handleAcceptMission = async () => {
    if (missionAccepted) {
      navigate(dailyChallenge.to);
      return;
    }

    setAcceptingMission(true);
    try {
      const res = await apiFetch("/dashboard/mission/accept", {
        method: "POST",
        body: { dateKey: getTodayDateKey() },
      });
      setData((prev) => ({
        ...prev,
        dailyMission: res.dailyMission,
      }));
      navigate(dailyChallenge.to);
    } catch {
      navigate(dailyChallenge.to);
    } finally {
      setAcceptingMission(false);
    }
  };

  const quests = [
    { label: "Chat with AI Buddy", xp: "+8 XP", done: (stats.chatsSent || 0) >= 1, to: "/chat" },
    { label: "Snap & Solve a doubt", xp: "+20 XP", done: (stats.doubtsSolved || 0) >= 1, to: "/doubts" },
    { label: "Finish a Quiz match", xp: "+20-60 XP", done: (stats.quizzesCompleted || 0) >= 1, to: "/quiz" },
    { label: "Upload study notes", xp: "+15 XP", done: (stats.notesUploaded || 0) >= 1, to: "/notes" },
  ];
  const questsDone = quests.filter((q) => q.done).length;

  return (
    <div className="space-y-6">
      {/* Vibrant Hero Banner */}
      <div className="relative overflow-hidden rounded-[2rem] border-b-4 border-teal-700 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 p-6 sm:p-7 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              <Rocket className="h-3.5 w-3.5" /> Level {profileUser?.level || 1} Explorer
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold">
              Hey {profileUser?.displayName || profileUser?.username}, ready to level up?
            </h1>
            <div className="flex items-center gap-3 pt-1 max-w-md">
              <div className="h-3 flex-1 rounded-full bg-black/20 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-700"
                  style={{ width: `${Math.max(5, Math.min(100, ((profileUser?.levelProgress || 0) / 200) * 100))}%` }}
                />
              </div>
              <span className="text-xs font-extrabold text-amber-100 whitespace-nowrap">
                {profileUser?.levelProgress || 0} / 200 XP
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="rounded-2xl border-b-4 border-orange-700 bg-orange-500 px-5 py-3 text-center shadow-md">
              <div className="flex items-center justify-center gap-1 text-white font-display font-bold text-2xl">
                <Flame className="h-6 w-6 text-amber-200 fill-amber-200" /> {profileUser?.streak || 0}
              </div>
              <p className="text-[11px] font-bold uppercase text-orange-100">Streak</p>
            </div>
            <div className="rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-5 py-3 text-center shadow-md text-slate-900">
              <div className="flex items-center justify-center gap-1 font-display font-bold text-2xl">
                <Zap className="h-6 w-6 fill-slate-900" /> {profileUser?.xp || 0}
              </div>
              <p className="text-[11px] font-extrabold uppercase opacity-80">Total XP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Mission Strip */}
      <div
        className={`card-pop flex flex-wrap items-center justify-between gap-4 border-l-8 px-6 py-4 transition-colors ${
          missionAccepted
            ? "border-l-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/20"
            : "border-l-amber-400 bg-amber-50/70 dark:bg-amber-950/20"
        }`}
      >
        <div>
          <div className="flex items-center gap-2">
            <p
              className={`text-xs font-extrabold uppercase tracking-wider ${
                missionAccepted
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              }`}
            >
              Today's Mission
            </p>
            {missionAccepted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-200/80 dark:bg-emerald-900/60 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" /> Accepted
              </span>
            )}
          </div>
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white">{dailyChallenge.text}</p>
          {missionAccepted && (
            <p className="mt-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Awesome! You&apos;ve accepted today&apos;s mission — jump back in anytime.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleAcceptMission}
          disabled={acceptingMission}
          className={`${missionAccepted ? "btn-mint" : "btn-coral"} px-5 py-2.5 text-sm disabled:opacity-70`}
        >
          {acceptingMission ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Accepting...
            </>
          ) : missionAccepted ? (
            <>
              Continue Mission <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              Accept Mission <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {/* Colorful Stat Tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Avg Accuracy", value: `${overview.avgQuizScore || 0}%`, sub: `${overview.quizzesTaken || 0} matches played`, icon: Trophy, bg: "bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300", top: "border-t-4 border-t-amber-400", to: "/performance" },
          { label: "Cards Due", value: overview.dueCards || 0, sub: `${overview.totalCards || 0} total flashcards`, icon: Layers, bg: "bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300", top: "border-t-4 border-t-pink-500", to: "/flashcards" },
          { label: "Vault Items", value: overview.savedItems || 0, sub: "Essays, doubts & plans", icon: Bookmark, bg: "bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300", top: "border-t-4 border-t-sky-500", to: "/library" },
          { label: "Notes Lab", value: overview.documentsUploaded || 0, sub: "PDFs ready to chat", icon: FileText, bg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300", top: "border-t-4 border-t-emerald-500", to: "/notes" },
        ].map(({ label, value, sub, icon: Icon, bg, top, to }) => (
          <Link key={label} to={to} className={`card-pop p-5 ${top}`}>
            <div className={`inline-flex rounded-2xl p-3 ${bg}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{label}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Quests + Quick Arena Buttons */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 card-pop p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
              <Target className="h-5 w-5 text-emerald-500" />
              Starter Quests
            </h2>
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              {questsDone} / {quests.length} Done
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {quests.map((q) => (
              <Link
                key={q.label}
                to={q.to}
                className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-sm font-bold transition ${
                  q.done
                    ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300"
                    : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:border-amber-400"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {q.done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-400 shrink-0" />
                  )}
                  {q.label}
                </span>
                <span className="rounded-full bg-amber-200/80 dark:bg-amber-900/60 px-2 py-0.5 text-[11px] font-extrabold text-amber-900 dark:text-amber-300 shrink-0">
                  {q.xp}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Weak Topics */}
        <div className="card-pop p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Boss Battles
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Topics below 75% to conquer</p>
          {data?.weakTopics?.length ? (
            <ul className="space-y-2.5">
              {data.weakTopics.map((t) => (
                <li key={t.topic} className="flex items-center justify-between rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900 px-3.5 py-2.5 text-sm">
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate pr-2">{t.topic}</span>
                  <span className="font-extrabold text-orange-600 dark:text-orange-400 shrink-0">{t.avgScore}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              All clear! Play a quiz to unlock topic challenges.
            </p>
          )}
        </div>
      </div>

      {/* Chunky Quick Launch Buttons */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/chat" className="btn-sky py-3.5 text-sm"><MessageSquare className="h-4 w-4" /> AI Study Buddy</Link>
        <Link to="/doubts" className="btn-coral py-3.5 text-sm"><Camera className="h-4 w-4" /> Snap & Solve</Link>
        <Link to="/notes" className="btn-mint py-3.5 text-sm"><FileText className="h-4 w-4" /> Notes Lab</Link>
        <Link to="/quiz" className="btn-mango py-3.5 text-sm"><Trophy className="h-4 w-4" /> Quiz Arena</Link>
      </div>

      {/* Performance Chart + Badges */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-pop p-6 min-w-0 overflow-hidden">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Score Streak Chart</h2>
          {data?.quizTrend?.length ? (
            <div className="mt-6 flex items-end gap-3 h-44 overflow-x-auto pb-1">
              {data.quizTrend.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-1 min-w-[44px] flex-col items-center gap-1.5 h-full"
                  title={`${q.topic}: ${q.score}% (${q.mode})`}
                >
                  <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 shrink-0">
                    {q.score}%
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className={`w-full max-w-[48px] mx-auto rounded-t-xl transition-all ${
                        q.score >= 75 ? "bg-emerald-500" : q.score >= 50 ? "bg-amber-400" : "bg-orange-500"
                      }`}
                      style={{ height: `${Math.max(10, q.score)}%` }}
                    />
                  </div>
                  <span className="w-full text-center text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                    {q.topic}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Play your first Quiz Arena match to light up this chart!
            </div>
          )}
        </div>

        <div className="card-pop p-6 min-w-0">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white mb-4">
            <Award className="h-5 w-5 text-amber-500" />
            Trophy Shelf
          </h2>
          {profileUser?.badges?.length ? (
            <div className="flex flex-wrap gap-2.5">
              {profileUser.badges.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 border-2 border-amber-300 dark:border-amber-800 px-3.5 py-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-300"
                >
                  <Award className="h-3.5 w-3.5" /> {b}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Complete quests to fill your Trophy Shelf with shiny badges!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
