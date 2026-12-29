import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  Camera,
  FileText,
  Layers,
  Trophy,
  MessageSquare,
  Flame,
  Zap,
  Star,
} from "lucide-react";
import { AI_SERVICES, TESTIMONIALS } from "../data/siteContent";

const PILL_STYLES = [
  "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800",
  "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  "bg-pink-100 text-pink-800 border-pink-300 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-800",
  "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
];

const CARD_ACCENTS = [
  "border-t-4 border-t-sky-500",
  "border-t-4 border-t-orange-500",
  "border-t-4 border-t-amber-400",
  "border-t-4 border-t-pink-500",
  "border-t-4 border-t-emerald-500",
  "border-t-4 border-t-teal-500",
];

export default function Landing() {
  return (
    <div>
      {/* Energetic Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-600 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-900 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Study Smarter • Earn XP • Keep Your Streak!
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              School feels like a <span className="text-amber-300">game</span> with Saarthi
            </h1>
            <p className="max-w-xl text-lg text-emerald-50 font-medium">
              Snap a photo of any tough question, chat with your PDF notes in Hindi, English,
              German or Spanish, flip smart flashcards, and challenge yourself in Quiz Arena!
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/signup" className="btn-mango px-7 py-3.5 text-base">
                Start Playing Free <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/courses"
                className="btn-chunky border-white/30 bg-white/15 px-6 py-3.5 text-base text-white hover:bg-white/25 backdrop-blur-sm"
              >
                Explore Tools
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-sm font-bold text-amber-100">
              <span className="inline-flex items-center gap-1.5"><Flame className="h-4 w-4 text-amber-300" /> Daily Streaks</span>
              <span className="inline-flex items-center gap-1.5"><Zap className="h-4 w-4 text-amber-300" /> XP & Badges</span>
              <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-300 fill-amber-300" /> 10 Languages</span>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <img
              src="/img/carousel-1.jpg"
              alt="Students learning with Saarthi"
              className="rounded-[2rem] shadow-2xl border-4 border-white/40 object-cover h-[410px] w-full"
            />
            <div className="absolute -top-5 -right-4 rounded-2xl bg-amber-300 px-4 py-2.5 text-slate-900 shadow-xl border-b-4 border-amber-500 animate-float">
              <p className="text-xs font-extrabold uppercase">+20 XP Earned!</p>
              <p className="font-display text-lg font-bold">Doubt Solved</p>
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-white shadow-xl border-b-4 border-emerald-500">
              <div className="flex items-center gap-2">
                <Flame className="h-6 w-6 text-orange-500 fill-orange-400" />
                <div>
                  <p className="font-display text-lg font-bold leading-none">7-Day Streak!</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Keep going, champion</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Colorful Feature Chips */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { icon: MessageSquare, label: "Streaming AI Buddy" },
            { icon: Camera, label: "Photo Doubt Solver" },
            { icon: FileText, label: "Chat with PDFs" },
            { icon: Layers, label: "3D Flip Flashcards" },
            { icon: Trophy, label: "Timed Quiz Arena" },
          ].map(({ icon: Icon, label }, i) => (
            <div
              key={label}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-2.5 text-sm font-bold shadow-sm ${PILL_STYLES[i]}`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Power Tools Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Your Study Superpowers
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Pick a tool, earn XP, unlock badges, and watch your scores soar.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {AI_SERVICES.map((service, idx) => (
            <div
              key={service.title}
              className={`card-pop overflow-hidden flex flex-col ${CARD_ACCENTS[idx % CARD_ACCENTS.length]}`}
            >
              <img src={service.image} alt={service.title} className="h-44 w-full object-cover" />
              <div className="p-6 flex flex-1 flex-col">
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{service.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 flex-1">{service.description}</p>
                <Link
                  to={service.to}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-600 dark:text-emerald-400 hover:gap-2.5 transition-all"
                >
                  Jump In <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Student Stories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
              Loved by Students & Teachers
            </h2>
            <p className="mt-1 text-slate-600 dark:text-slate-300">Real learners leveling up every day.</p>
          </div>
          <Link to="/testimonials" className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline">
            See all stories →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.slice(0, 3).map((t, i) => (
            <div key={t.name} className="card-pop p-6">
              <div className="flex gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">"{t.text}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl font-display font-bold text-white ${
                    i === 0 ? "bg-emerald-500" : i === 1 ? "bg-orange-500" : "bg-sky-500"
                  }`}
                >
                  {t.initial}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
