import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { AI_SERVICES } from "../data/siteContent";

export default function Courses() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-12">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-center text-white shadow-lg">
        <h1 className="text-4xl font-extrabold">AI Services & Study Tools</h1>
        <p className="mx-auto mt-3 max-w-2xl text-indigo-100">
          Explore every AI-powered tool inside Saarthi — from streaming tutoring and photo doubt
          solving to PDF notes chat and timed mock exams.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {AI_SERVICES.map((service) => (
          <div
            key={service.title}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
          >
            <img src={service.image} alt={service.title} className="h-48 w-full object-cover" />
            <div className="flex flex-1 flex-col p-6">
              <h2 className="text-xl font-bold text-slate-900">{service.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{service.description}</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700 flex-1">
                {service.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                to={service.to}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                Open Tool <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
