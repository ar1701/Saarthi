import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  Camera,
  FileText,
  Layers,
  Trophy,
  Sparkles,
  Bookmark,
  TrendingUp,
  User,
  LogOut,
  GraduationCap,
  Flame,
  Zap,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import FocusTimer from "./FocusTimer";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Home Base", icon: LayoutDashboard, color: "text-emerald-500" },
  { to: "/chat", label: "AI Study Buddy", icon: MessageSquare, color: "text-sky-500" },
  { to: "/doubts", label: "Snap & Solve", icon: Camera, color: "text-orange-500" },
  { to: "/notes", label: "Notes Lab", icon: FileText, color: "text-amber-500" },
  { to: "/flashcards", label: "Flashcards", icon: Layers, color: "text-pink-500" },
  { to: "/quiz", label: "Quiz Arena", icon: Trophy, color: "text-yellow-500" },
  { to: "/tools", label: "Super Tools", icon: Sparkles, color: "text-teal-500" },
  { to: "/library", label: "My Vault", icon: Bookmark, color: "text-cyan-500" },
  { to: "/performance", label: "Performance", icon: TrendingUp, color: "text-lime-600" },
  { to: "/profile", label: "My Profile", icon: User, color: "text-slate-500" },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-all ${
      isActive
        ? "bg-emerald-500 text-white border-b-4 border-emerald-700 shadow-sm"
        : "text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
    }`;

  return (
    <div className="flex min-h-screen transition-colors">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r-2 border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b-2 border-slate-100 dark:border-slate-800 px-4 py-3.5">
          <Link to="/" className="flex items-center gap-2 text-xl font-display font-bold text-emerald-600 dark:text-emerald-400">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-sm border-b-2 border-emerald-800 animate-wiggle">
              <GraduationCap className="h-5 w-5" />
            </div>
            Saarthi
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl p-2 text-slate-500 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 transition"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              className="lg:hidden rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Gamified Player Card */}
        {user && (
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="mx-3 mt-3 block rounded-2xl border-b-4 border-teal-700 bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 p-3.5 text-white shadow-md hover:brightness-105 transition"
          >
            <div className="flex items-center justify-between text-[11px] font-extrabold uppercase">
              <span className="rounded-full bg-white/25 px-2 py-0.5">LVL {user.level || 1}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/90 px-2 py-0.5">
                <Flame className="h-3 w-3 text-amber-200" /> {user.streak || 0}d
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xl font-display font-bold">
              <Zap className="h-5 w-5 text-amber-300 fill-amber-300" /> {user.xp || 0} XP
            </div>
            <div className="mt-2 h-2.5 w-full rounded-full bg-black/20 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-amber-300 transition-all duration-500"
                style={{ width: `${Math.max(6, Math.min(100, ((user.levelProgress || 0) / 200) * 100))}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] font-semibold text-emerald-50">
              {200 - (user.levelProgress || 0)} XP until Level {(user.level || 1) + 1}!
            </p>
          </Link>
        )}

        {/* Built-in Pomodoro Focus Timer */}
        <FocusTimer />

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, color }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={linkClass}
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : color}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t-2 border-slate-100 dark:border-slate-800 p-3 space-y-1.5">
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2.5 rounded-2xl px-3 py-2 hover:bg-amber-50 dark:hover:bg-slate-800 transition"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400 font-display font-bold text-slate-900">
              {(user?.displayName || user?.username || "S").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                {user?.displayName || user?.username}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b-2 border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">Saarthi</span>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
