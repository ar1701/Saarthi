import React, { useEffect, useState } from "react";
import { User, Save, Loader2, CheckCircle2, Flame, Zap, Award } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { LANGUAGES } from "../data/siteContent";

export default function Profile() {
  const { user, profile, refreshUser } = useAuth();
  const [form, setForm] = useState({
    displayName: "",
    phone: "",
    preferredLanguage: "English",
    bio: "",
    grade: "",
    school: "",
    subjects: "",
    goals: "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({
      displayName: user?.displayName || "",
      phone: user?.phone || "",
      preferredLanguage: user?.preferredLanguage || "English",
      bio: profile?.bio || "",
      grade: profile?.grade || "",
      school: profile?.school || "",
      subjects: Array.isArray(profile?.subjects) ? profile.subjects.join(", ") : "",
      goals: profile?.goals || "",
    });
  }, [user, profile]);

  const setField = (k) => (e) => {
    setSaved(false);
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await apiFetch("/auth/profile", {
        method: "PUT",
        body: {
          ...form,
          subjects: form.subjects
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        },
      });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-extrabold backdrop-blur-sm animate-float">
              {(user?.displayName || user?.username || "S").charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">{user?.displayName || user?.username}</h1>
              <p className="text-sm text-indigo-100">@{user?.username} • {user?.email}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="rounded-2xl bg-white/15 px-4 py-2 text-center backdrop-blur-sm">
              <div className="flex items-center gap-1 font-bold text-amber-300">
                <Flame className="h-4 w-4" /> {user?.streak || 0}d
              </div>
              <p className="text-[11px] text-indigo-100">Streak</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-2 text-center backdrop-blur-sm">
              <div className="flex items-center gap-1 font-bold text-amber-300">
                <Zap className="h-4 w-4" /> {user?.xp || 0}
              </div>
              <p className="text-[11px] text-indigo-100">Level {user?.level || 1}</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-2 text-center backdrop-blur-sm">
              <div className="flex items-center gap-1 font-bold text-amber-300">
                <Award className="h-4 w-4" /> {user?.badges?.length || 0}
              </div>
              <p className="text-[11px] text-indigo-100">Badges</p>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <User className="h-5 w-5 text-indigo-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Edit Profile Details</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Display Name
            </label>
            <input
              value={form.displayName}
              onChange={setField("displayName")}
              placeholder="Your full name"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Phone
            </label>
            <input
              value={form.phone}
              onChange={setField("phone")}
              placeholder="Optional phone number"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Default AI Language
            </label>
            <select
              value={form.preferredLanguage}
              onChange={setField("preferredLanguage")}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Grade / Year
            </label>
            <input
              value={form.grade}
              onChange={setField("grade")}
              placeholder="e.g. Class 12, B.Tech 2nd Year"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              School / College
            </label>
            <input
              value={form.school}
              onChange={setField("school")}
              placeholder="Your institution"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Subjects (comma-separated)
            </label>
            <input
              value={form.subjects}
              onChange={setField("subjects")}
              placeholder="Maths, Physics, CS"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Bio
          </label>
          <textarea
            rows={2}
            value={form.bio}
            onChange={setField("bio")}
            placeholder="Tell us a bit about yourself..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Study Goals
          </label>
          <textarea
            rows={2}
            value={form.goals}
            onChange={setField("goals")}
            placeholder="e.g. Crack JEE Advanced, score 95%+ in boards, master DSA..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <div>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Profile updated!
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
