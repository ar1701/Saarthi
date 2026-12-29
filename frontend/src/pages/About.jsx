import React from "react";
import { Bot, GraduationCap, Globe, Sparkles } from "lucide-react";

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-14">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-center text-white shadow-lg">
        <h1 className="text-4xl font-extrabold">About Saarthi</h1>
        <p className="mx-auto mt-3 max-w-2xl text-indigo-100">
          Revolutionizing education through AI-powered learning solutions and innovative technology.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Bot,
            title: "AI-Powered Learning",
            desc: "Personalized tutoring experiences that adapt to each student's unique pace and learning style.",
          },
          {
            icon: GraduationCap,
            title: "Educational Excellence",
            desc: "NEP 2020-aligned syllabi, quizzes, and study planners built for real classroom outcomes.",
          },
          {
            icon: Globe,
            title: "Built for Accessibility",
            desc: "Multilingual & voice-first doubt solving designed to bridge urban and rural learning gaps.",
          },
          {
            icon: Sparkles,
            title: "Active Recall First",
            desc: "Interactive flashcards, spaced repetition, and exam analytics that lock in mastery.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm text-slate-600">{desc}</p>
          </div>
        ))}
      </div>

      <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-3xl font-extrabold text-slate-900">Our Mission</h2>
          <p className="text-slate-600 leading-relaxed">
            Traditional education often moves like a stagnant clock, leaving students unprepared for
            a rapidly changing world. Saarthi disrupts that gap by giving every student — whether in
            a metro city or a rural town — instant access to visual doubt solving, structured notes,
            smart quizzes, and personalized study guidance.
          </p>
          <p className="text-slate-600 leading-relaxed">
            Our platform combines the flexibility of modern OpenRouter LLMs with proven learning
            science like spaced repetition, timed practice, and progress tracking.
          </p>
        </div>
        <img
          src="/img/about.jpg"
          alt="About Saarthi"
          className="h-80 w-full rounded-2xl object-cover shadow-md"
        />
      </div>
    </div>
  );
}
