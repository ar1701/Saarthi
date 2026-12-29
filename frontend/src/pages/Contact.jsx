import React, { useState } from "react";
import { Mail, MapPin, Phone, Globe, Send, CheckCircle2, Loader2 } from "lucide-react";
import { apiFetch } from "../api/client";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await apiFetch("/contact", { method: "POST", body: form });
      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-10">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-center text-white shadow-lg">
        <h1 className="text-4xl font-extrabold">Contact Us</h1>
        <p className="mx-auto mt-3 max-w-xl text-indigo-100">
          Questions about Saarthi, school partnerships, or feedback? Send a real message below.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-5">
        <div className="md:col-span-2 space-y-4">
          <a
            href="mailto:ayushrajj30@gmail.com"
            className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-indigo-400 transition"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Email</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">ayushrajj30@gmail.com</p>
            </div>
          </a>

          <a
            href="tel:+916203392086"
            className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-indigo-400 transition"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Phone</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">+916203392086</p>
            </div>
          </a>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Location</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">in the milky way</p>
            </div>
          </div>

          <a
            href="https://ayushrajj.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-indigo-400 transition"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Portfolio</h3>
              <p className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
                ayushrajj.vercel.app
              </p>
            </div>
          </a>
        </div>

        <div className="md:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Message Sent!</h2>
              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Your message has been delivered and saved. Ayush will get back to you soon.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  value={form.name}
                  onChange={setField("name")}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={setField("email")}
                  placeholder="Your email"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <input
                required
                value={form.subject}
                onChange={setField("subject")}
                placeholder="Subject"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={setField("message")}
                placeholder="How can we help?"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
              {error && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
