# Saarthi v2.0 — AI-Powered Education Platform

Revived and restructured into a modern **React + Vite + Tailwind CSS** frontend and a clean **Express + MongoDB + OpenRouter** REST API backend, configured for **Vercel** deployment.

## Architecture

```text
Saarthi/
├── api/index.js              # Vercel serverless entry point -> Express app
├── backend/
│   ├── package.json
│   └── src/
│       ├── app.js            # Express middleware, CORS, Helmet, rate limiting, DB connection
│       ├── server.js         # Local dev entry point
│       ├── config/           # env.js, db.js (cached serverless Mongoose connection)
│       ├── models/           # User, Profile, ChatThread, SavedItem, FlashcardDeck, QuizResult, StudyDocument
│       ├── middleware/       # JWT auth (HttpOnly cookie + Bearer), in-memory multer upload, error handler
│       ├── services/         # OpenRouter LLM (text, SSE streaming, vision), gamification, PDF/text parser
│       ├── controllers/      # auth, ai, chat, quiz, flashcards, library, documents, dashboard
│       └── routes/           # /api/* REST routes
├── frontend/
│   ├── public/img/           # Preserved Saarthi images & assets
│   ├── package.json
│   └── src/
│       ├── api/client.js     # Fetch + SSE streaming helper
│       ├── context/          # AuthContext (JWT, XP, streak, badges)
│       ├── components/       # Layouts, Navbar, Footer, Markdown/KaTeX renderer, Voice & Language controls
│       └── pages/            # Public pages + protected study workspace
├── package.json              # Root scripts + backend dependencies for Vercel
├── vercel.json               # Builds frontend/dist & routes /api/* to api/index.js
└── .env.example
```

## Features

- **Public Pages (no login required):** Landing, AI Services, About, Team, Testimonials, Contact, Privacy/Terms/Cookies.
- **Modern Auth:** Username/email + password with `bcryptjs` password hashing and `JWT` in HttpOnly cookies (plus Bearer fallback).
- **OpenRouter LLM Integration:** Works with any text or vision model via `OPENROUTER_MODEL` and `OPENROUTER_VISION_MODEL`.
- **In-Memory Uploads (No Cloudinary needed):** Problem images and PDF/TXT/MD study notes are processed directly in memory — Vercel serverless-ready.
- **Streaming AI Study Chat:** Persistent chat threads in MongoDB with real-time SSE streaming, Markdown + LaTeX math (`KaTeX`), voice input/output, and multilingual support (English, Hindi, Hinglish, Bengali, Tamil, Telugu, Marathi, Gujarati).
- **Chat with Your Notes / PDFs:** Upload notes, generate exam summaries, chat grounded in your material, or create quizzes & flashcards from them.
- **Interactive Flashcards:** 3D flip-card decks with SM-2-lite spaced repetition scheduling and due-today counts.
- **Quiz & Timed Exam Mode:** Practice and timed mock tests with explanations, quiz history, and automatic weak-topic detection.
- **AI Study Tools Suite:** NEP 2020 Syllabus Generator, Essay Writer, Code Explainer, Study Planner, and Quick Ask — all auto-saved to your **Saved Library**.
- **Personal Study Dashboard & Gamification:** XP, levels, daily streaks, badges, quiz score trends, and weak topics.
- **Grade / CGPA Calculator:** Interactive 10-point GPA and percentage estimator.

## Environment Variables

Copy `.env.example` to `.env` (and add the same variables in Vercel Project Settings):

```env
ATLASDB_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/saarthi?retryWrites=true&w=majority
JWT_SECRET=your-long-random-secret-key
OPENROUTER_API_KEY=sk-or-v1-your-openrouter-api-key
OPENROUTER_MODEL=openai/gpt-4o-mini
OPENROUTER_VISION_MODEL=openai/gpt-4o-mini
OPENROUTER_SITE_URL=https://your-vercel-domain.vercel.app
OPENROUTER_APP_NAME=Saarthi
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

## Local Development

```bash
# Install all dependencies (root, backend, frontend)
npm run install:all

# Run backend (port 5000) and frontend (port 5173) together
npm run dev
```

Or separately:

```bash
npm run dev:backend
npm run dev:frontend
```

## Deploying to Vercel

1. Push this repo to GitHub.
2. Ensure Vercel uses the repository root (reads `vercel.json`).
3. Set `ATLASDB_URL`, `JWT_SECRET`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, and `OPENROUTER_VISION_MODEL` in Vercel Environment Variables.
4. Deploy! Vercel builds `frontend/dist` and serves `/api/*` via `api/index.js`.
