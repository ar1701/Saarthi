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
  Calculator,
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

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/doubts", label: "Doubt Solver", icon: Camera },
  { to: "/notes", label: "Chat with Notes", icon: FileText },
  { to: "/flashcards", label: "Flashcards", icon: Layers },
  { to: "/quiz", label: "Quiz & Exam", icon: Trophy },
  { to: "/tools", label: "AI Tools", icon: Sparkles },
  { to: "/library", label: "Saved Library", icon: Bookmark },
  { to: "/grading", label: "Grade Calculator", icon: Calculator },
  { to: "/profile", label: "Profile Settings", icon: User },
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
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
        : "text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-700 dark:hover:text-indigo-300"
    }`;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            Saarthi
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-1.5 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              className="lg:hidden rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Gamification Card */}
        {user && (
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="mx-3 mt-4 block rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-4 text-white shadow-md hover:scale-[1.02] transition-transform animate-glow"
          >
            <div className="flex items-center justify-between text-xs font-semibold opacity-95">
              <span className="rounded-full bg-white/20 px-2 py-0.5">LVL {user.level || 1}</span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-300" /> {user.streak || 0}d streak
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xl font-extrabold">
              <Zap className="h-4 w-4 text-amber-300" /> {user.xp || 0} XP
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-300 transition-all duration-500"
                style={{ width: `${Math.min(100, ((user.levelProgress || 0) / 200) * 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] text-indigo-100">
              {200 - (user.levelProgress || 0)} XP to Level {(user.level || 1) + 1}
            </p>
          </Link>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={linkClass}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 dark:border-slate-800 p-3 space-y-2">
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="block rounded-xl px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">
              {user?.displayName || user?.username}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-bold text-indigo-600 dark:text-indigo-400">Saarthi</span>
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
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
