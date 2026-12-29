import React from "react";
import { Link } from "react-router-dom";
import { Star, Rocket } from "lucide-react";
import { TESTIMONIALS } from "../data/siteContent";

export default function Testimonials() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-12">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-center text-white shadow-lg">
        <h1 className="text-4xl font-extrabold">Student & Teacher Stories</h1>
        <p className="mx-auto mt-3 max-w-2xl text-indigo-100">
          Real stories from real people who have transformed their learning journey with Saarthi.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex gap-1 text-amber-400 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-sm italic text-slate-700 leading-relaxed">"{t.text}"</p>
            <div className="mt-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
                {t.initial}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{t.name}</h4>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-slate-900 p-10 text-center text-white">
        <h2 className="text-3xl font-extrabold">Ready to Transform Your Learning?</h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-300">
          Join thousands of students who are already experiencing the future of AI-powered education.
        </p>
        <Link
          to="/courses"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50 transition"
        >
          <Rocket className="h-4 w-4" /> Start Learning Today
        </Link>
      </div>
    </div>
  );
}
