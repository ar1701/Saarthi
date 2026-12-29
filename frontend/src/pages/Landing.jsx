import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Camera, FileText, Layers, Trophy, MessageSquare } from "lucide-react";
import { AI_SERVICES, TESTIMONIALS } from "../data/siteContent";

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              One Platform for Schools & Students
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Learn Smarter with <span className="text-amber-300">Saarthi</span>
            </h1>
            <p className="max-w-xl text-lg text-indigo-100">
              Your 24/7 AI study partner — stream answers in English, Hindi & regional languages,
              solve textbook doubts from photos, chat with your PDF notes, master flashcards with
              spaced repetition, and ace timed mock exams.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg hover:bg-indigo-50 transition"
              >
                Start Learning Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Explore AI Services
              </Link>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <img
              src="/img/carousel-1.jpg"
              alt="Students learning with Saarthi"
              className="rounded-3xl shadow-2xl ring-1 ring-white/20 object-cover h-[420px] w-full"
            />
            <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white p-4 text-slate-900 shadow-xl">
              <p className="text-xs font-semibold uppercase text-indigo-600">AI Study Suite</p>
              <p className="text-lg font-bold">10+ Smart Tools</p>
              <p className="text-xs text-slate-500">Multilingual • Voice • Streaming</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { icon: MessageSquare, label: "Streaming AI Chat" },
            { icon: Camera, label: "Visual Doubt Solver" },
            { icon: FileText, label: "Chat with PDFs" },
            { icon: Layers, label: "Spaced Repetition" },
            { icon: Trophy, label: "Exam Mode & XP" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold text-slate-800">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Services Preview */}
      <section className="bg-white py-16 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Excel</h2>
            <p className="mt-3 text-slate-600">
              Built for school and college students with modern AI tools that save everything to
              your personal study workspace.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {AI_SERVICES.map((service) => (
              <div
                key={service.title}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition hover:shadow-lg hover:-translate-y-1"
              >
                <img
                  src={service.image}
                  alt={service.title}
                  className="h-44 w-full object-cover"
                />
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900">{service.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{service.description}</p>
                  <Link
                    to={service.to}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 group-hover:gap-2 transition-all"
                  >
                    Try it now <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">Loved by Students & Teachers</h2>
            <p className="mt-2 text-slate-600">Real stories from learners transforming their studies with Saarthi.</p>
          </div>
          <Link to="/testimonials" className="text-sm font-semibold text-indigo-600 hover:underline">
            View all stories →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.slice(0, 3).map((t) => (
            <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm italic text-slate-700 leading-relaxed">"{t.text}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
                  {t.initial}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
