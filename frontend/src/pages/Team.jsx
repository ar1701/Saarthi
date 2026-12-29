import React from "react";
import { TEAM_MEMBERS } from "../data/siteContent";

export default function Team() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-12">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-center text-white shadow-lg">
        <h1 className="text-4xl font-extrabold">Our Team</h1>
        <p className="mx-auto mt-3 max-w-2xl text-indigo-100">
          Expert educators and innovators combining decades of experience with cutting-edge AI.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {TEAM_MEMBERS.map((member) => (
          <div
            key={member.name}
            className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:shadow-lg"
          >
            <img
              src={member.image}
              alt={member.name}
              className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-indigo-50"
            />
            <h3 className="mt-4 text-lg font-bold text-slate-900">{member.name}</h3>
            <p className="text-sm font-semibold text-indigo-600">{member.role}</p>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">{member.description}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {member.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        {[
          { num: "50+", label: "Years Combined Experience" },
          { num: "10K+", label: "Students Helped" },
          { num: "500+", label: "Schools Partnered" },
          { num: "99%", label: "Satisfaction Rate" },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-3xl font-extrabold text-indigo-600">{s.num}</p>
            <p className="mt-1 text-sm text-slate-600">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
