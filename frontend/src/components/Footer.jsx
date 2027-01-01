import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                <GraduationCap className="h-5 w-5" />
              </div>
              Saarthi
            </Link>
            <p className="text-sm text-slate-400">
              One platform for schools and students — empowering learners with AI-driven tutoring,
              visual doubt solving, notes chat, flashcards, and smart analytics.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/courses" className="hover:text-white transition">AI Services</Link></li>
              <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link to="/team" className="hover:text-white transition">Our Team</Link></li>
              <li><Link to="/testimonials" className="hover:text-white transition">Testimonials</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Study Tools</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/chat" className="hover:text-white transition">AI Study Chat</Link></li>
              <li><Link to="/doubts" className="hover:text-white transition">Visual Doubt Solver</Link></li>
              <li><Link to="/notes" className="hover:text-white transition">Chat with Notes</Link></li>
              <li><Link to="/flashcards" className="hover:text-white transition">Flashcards & Quiz</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-white transition">Terms of Service</Link></li>
              <li><Link to="/cookie-policy" className="hover:text-white transition">Cookie Policy</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact Support</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Saarthi. Built to make quality education accessible for everyone.
        </div>
      </div>
    </footer>
  );
}
