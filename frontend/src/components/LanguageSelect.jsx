import React from "react";
import { Globe } from "lucide-react";
import { LANGUAGES } from "../data/siteContent";

export default function LanguageSelect({ value, onChange, className = "" }) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-sm ${className}`}
    >
      <Globe className="h-4 w-4 text-indigo-500 shrink-0" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-slate-700 dark:text-slate-100 font-medium focus:outline-none cursor-pointer"
        aria-label="Response language"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang} value={lang} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
            {lang}
          </option>
        ))}
      </select>
    </div>
  );
}
