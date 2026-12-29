import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import About from "./pages/About";
import Courses from "./pages/Courses";
import Team from "./pages/Team";
import Testimonials from "./pages/Testimonials";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import DoubtSolver from "./pages/DoubtSolver";
import NotesChat from "./pages/NotesChat";
import Flashcards from "./pages/Flashcards";
import QuizGenerator from "./pages/QuizGenerator";
import AITools from "./pages/AITools";
import Library from "./pages/Library";
import GradeCalculator from "./pages/GradeCalculator";
import Profile from "./pages/Profile";

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/team" element={<Team />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy-policy" element={<Legal type="privacy" />} />
        <Route path="/terms-of-service" element={<Legal type="terms" />} />
        <Route path="/cookie-policy" element={<Legal type="cookies" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      {/* Protected Study Workspace */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/doubts" element={<DoubtSolver />} />
        <Route path="/notes" element={<NotesChat />} />
        <Route path="/flashcards" element={<Flashcards />} />
        <Route path="/quiz" element={<QuizGenerator />} />
        <Route path="/tools" element={<AITools />} />
        <Route path="/library" element={<Library />} />
        <Route path="/grading" element={<GradeCalculator />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Legacy route aliases */}
      <Route path="/main" element={<Navigate to="/" replace />} />
      <Route path="/index" element={<Navigate to="/dashboard" replace />} />
      <Route path="/testimonial" element={<Navigate to="/testimonials" replace />} />
      <Route path="/form" element={<Navigate to="/doubts" replace />} />
      <Route path="/ask" element={<Navigate to="/tools" replace />} />
      <Route path="/syllabus" element={<Navigate to="/tools" replace />} />
      <Route path="/essay-writer" element={<Navigate to="/tools" replace />} />
      <Route path="/code-explainer" element={<Navigate to="/tools" replace />} />
      <Route path="/study-planner" element={<Navigate to="/tools" replace />} />
      <Route path="/flashcard-generator" element={<Navigate to="/flashcards" replace />} />
      <Route path="/quiz-generator" element={<Navigate to="/quiz" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
