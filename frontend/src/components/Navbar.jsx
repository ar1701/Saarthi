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
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-indigo-600">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span>Saarthi</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/courses" className={navLinkClass}>AI Services</NavLink>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
          <NavLink to="/team" className={navLinkClass}>Team</NavLink>
          <NavLink to="/testimonials" className={navLinkClass}>Testimonials</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl p-2 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                {user.streak || 0}d
                <span className="text-indigo-200">|</span>
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                {user.xp || 0} XP
              </div>
              <Link
                to="/dashboard"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600 transition"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <NavLink onClick={() => setOpen(false)} to="/" end className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">Home</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/courses" className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">AI Services</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/about" className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">About</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/team" className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">Team</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/testimonials" className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">Testimonials</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/contact" className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">Contact</NavLink>
          <div className="pt-2 border-t border-slate-100 flex gap-2">
            {user ? (
              <>
                <Link onClick={() => setOpen(false)} to="/dashboard" className="flex-1 text-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Dashboard</Link>
                <button onClick={handleLogout} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Logout</button>
              </>
            ) : (
              <>
                <Link onClick={() => setOpen(false)} to="/login" className="flex-1 text-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Log in</Link>
                <Link onClick={() => setOpen(false)} to="/signup" className="flex-1 text-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Sign up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
