import React from "react";

const CONTENT = {
  privacy: {
    title: "Privacy Policy",
    body: "Saarthi respects your privacy. Account credentials are encrypted with bcrypt, images uploaded to the Visual Doubt Solver are processed strictly in memory without permanent disk storage, and your study notes, chats, and quiz history belong solely to your account.",
  },
  terms: {
    title: "Terms of Service",
    body: "Saarthi provides AI-assisted educational tools for learning support. Always verify critical academic, medical, or legal facts independently. Users must not upload abusive, harmful, or copyrighted materials they do not have permission to study.",
  },
  cookies: {
    title: "Cookie Policy",
    body: "Saarthi uses essential HttpOnly authentication cookies solely to keep you securely signed in. We do not sell personal data or deploy invasive third-party ad tracking cookies.",
  },
};

export default function Legal({ type = "privacy" }) {
  const item = CONTENT[type] || CONTENT.privacy;
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm space-y-4">
        <h1 className="text-3xl font-extrabold text-slate-900">{item.title}</h1>
        <p className="text-sm text-slate-500">Last updated: December 2026</p>
        <p className="text-slate-700 leading-relaxed pt-2">{item.body}</p>
      </div>
    </div>
  );
}
