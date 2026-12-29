import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { GraduationCap, Menu, X, Flame, Zap, LogOut, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-xl text-sm font-bold transition ${
      isActive
        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
        : "text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-amber-50 dark:hover:bg-slate-800"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-2xl font-display font-bold text-emerald-600 dark:text-emerald-400">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white border-b-2 border-emerald-800">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span>Saarthi</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/courses" className={navLinkClass}>AI Tools</NavLink>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
          <NavLink to="/team" className={navLinkClass}>Team</NavLink>
          <NavLink to="/testimonials" className={navLinkClass}>Stories</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl p-2 text-slate-500 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 transition"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-3 py-1 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                {user.streak || 0}d
                <span className="opacity-30">|</span>
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                {user.xp || 0} XP
              </div>
              <Link to="/dashboard" className="btn-mint px-4 py-2 text-sm">
                Play & Learn
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-xl p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Log in
              </Link>
              <Link to="/signup" className="btn-mint px-4 py-2 text-sm">
                Start Free
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-2">
          <NavLink onClick={() => setOpen(false)} to="/" end className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200">Home</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/courses" className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200">AI Tools</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/about" className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200">About</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/team" className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200">Team</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/testimonials" className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200">Stories</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/contact" className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200">Contact</NavLink>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-2">
            {user ? (
              <>
                <Link onClick={() => setOpen(false)} to="/dashboard" className="btn-mint flex-1 py-2 text-sm">Dashboard</Link>
                <button onClick={handleLogout} className="rounded-xl border-2 border-slate-200 px-4 py-2 text-sm font-bold text-slate-700">Logout</button>
              </>
            ) : (
              <>
                <Link onClick={() => setOpen(false)} to="/login" className="flex-1 text-center rounded-xl border-2 border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200">Log in</Link>
                <Link onClick={() => setOpen(false)} to="/signup" className="btn-mint flex-1 py-2 text-sm">Start Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
