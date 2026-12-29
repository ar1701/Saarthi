import React, { useState } from "react";
import { Plus, Trash2, Calculator } from "lucide-react";

const GRADE_POINTS = {
  "A+": 10,
  A: 9,
  "B+": 8,
  B: 7,
  "C+": 6,
  C: 5,
  D: 4,
  F: 0,
};

export default function GradeCalculator() {
  const [rows, setRows] = useState([
    { name: "Mathematics", credits: 4, grade: "A" },
    { name: "Physics", credits: 4, grade: "B+" },
    { name: "Computer Science", credits: 3, grade: "A+" },
  ]);

  const totalCredits = rows.reduce((s, r) => s + (Number(r.credits) || 0), 0);
  const weighted = rows.reduce((s, r) => s + (Number(r.credits) || 0) * (GRADE_POINTS[r.grade] ?? 0), 0);
  const gpa = totalCredits ? (weighted / totalCredits).toFixed(2) : "0.00";
  const percentage = totalCredits ? (Number(gpa) * 9.5).toFixed(1) : "0.0";

  const updateRow = (i, key, val) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Grade & CGPA Calculator</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Calculate your weighted GPA (10-point scale) and estimated percentage.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white shadow-sm">
          <p className="text-xs font-semibold uppercase text-indigo-200">SGPA / CGPA</p>
          <p className="mt-1 text-3xl font-extrabold">{gpa}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Est. Percentage</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">{percentage}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Total Credits</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">{totalCredits}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <input
              value={r.name}
              onChange={(e) => updateRow(i, "name", e.target.value)}
              placeholder="Subject name"
              className="col-span-6 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min="1"
              max="10"
              value={r.credits}
              onChange={(e) => updateRow(i, "credits", e.target.value)}
              className="col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-center"
            />
            <select
              value={r.grade}
              onChange={(e) => updateRow(i, "grade", e.target.value)}
              className="col-span-3 rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              {Object.keys(GRADE_POINTS).map((g) => (
                <option key={g} value={g}>{g} ({GRADE_POINTS[g]})</option>
              ))}
            </select>
            <button
              onClick={() => setRows((prev) => prev.filter((_, idx) => idx !== i))}
              className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}

        <button
          onClick={() => setRows((prev) => [...prev, { name: "", credits: 3, grade: "A" }])}
          className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition"
        >
          <Plus className="h-4 w-4" /> Add Subject
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Calculator className="h-4 w-4" />
        Percentage estimate uses the standard CBSE/UGC multiplier (CGPA × 9.5).
      </div>
    </div>
  );
}
