import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Layers, Plus, Trash2, RotateCw, Loader2 } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";
import LanguageSelect from "../components/LanguageSelect";

export default function Flashcards() {
  const { user, applyReward } = useAuth();
  const [searchParams] = useSearchParams();
  const [decks, setDecks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("General");
  const [count, setCount] = useState(8);
  const [documentId, setDocumentId] = useState(searchParams.get("doc") || "");
  const [language, setLanguage] = useState(user?.preferredLanguage || "English");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  // Study mode state
  const [activeDeck, setActiveDeck] = useState(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const loadDecks = async () => {
    const data = await apiFetch("/flashcards");
    setDecks(data.decks || []);
  };

  useEffect(() => {
    loadDecks().catch(() => {});
    apiFetch("/documents")
      .then((d) => setDocuments(d.documents || []))
      .catch(() => {});
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setError("");
    try {
      const data = await apiFetch("/flashcards/generate", {
        method: "POST",
        body: { topic, subject, count, language, documentId: documentId || null },
      });
      applyReward(data.reward);
      setTopic("");
      await loadDecks();
      setActiveDeck(data.deck);
      setCardIndex(0);
      setFlipped(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleRate = async (rating) => {
    if (!activeDeck) return;
    const card = activeDeck.cards[cardIndex];
    try {
      const data = await apiFetch(`/flashcards/${activeDeck._id}/cards/${card._id}/review`, {
        method: "POST",
        body: { rating },
      });
      applyReward(data.reward);
      setFlipped(false);
      if (cardIndex + 1 < activeDeck.cards.length) {
        setCardIndex(cardIndex + 1);
      } else {
        setActiveDeck(null);
        loadDecks();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    await apiFetch(`/flashcards/${id}`, { method: "DELETE" });
    setDecks((prev) => prev.filter((d) => d._id !== id));
    if (activeDeck?._id === id) setActiveDeck(null);
  };

  if (activeDeck) {
    const card = activeDeck.cards[cardIndex];
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{activeDeck.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Card {cardIndex + 1} of {activeDeck.cards.length} • Click card to flip
            </p>
          </div>
          <button
            onClick={() => setActiveDeck(null)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Back to Decks
          </button>
        </div>

        {/* 3D Flip Card */}
        <div className="perspective-1000 h-72 cursor-pointer" onClick={() => setFlipped(!flipped)}>
          <div
            className={`relative h-full w-full transition-transform duration-500 preserve-3d ${
              flipped ? "rotate-y-180" : ""
            }`}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center shadow-lg backface-hidden">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">
                Question
              </span>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{card.question}</p>
              {card.hint && <p className="mt-4 text-xs text-slate-400">Hint: {card.hint}</p>}
              <span className="mt-6 inline-flex items-center gap-1 text-xs text-slate-400">
                <RotateCw className="h-3.5 w-3.5" /> Tap to reveal answer
              </span>
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-8 text-center text-white shadow-lg backface-hidden rotate-y-180">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200 mb-3">
                Answer
              </span>
              <p className="text-lg font-medium leading-relaxed">{card.answer}</p>
            </div>
          </div>
        </div>

        {/* SM-2-lite Rating Buttons */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { id: "again", label: "Again", sub: "Now", cls: "bg-rose-50 text-rose-700 hover:bg-rose-100" },
            { id: "hard", label: "Hard", sub: "1d", cls: "bg-amber-50 text-amber-700 hover:bg-amber-100" },
            { id: "good", label: "Good", sub: "3d", cls: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100" },
            { id: "easy", label: "Easy", sub: "4d+", cls: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => handleRate(btn.id)}
              className={`rounded-2xl p-3 text-center transition ${btn.cls}`}
            >
              <div className="text-sm font-bold">{btn.label}</div>
              <div className="text-[11px] opacity-80">{btn.sub}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Interactive Flashcards</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Generate flip-card decks powered by spaced repetition to remember concepts longer.
          </p>
        </div>
        <LanguageSelect value={language} onChange={setLanguage} />
      </div>

      <form onSubmit={handleGenerate} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <div className="grid gap-3 md:grid-cols-4">
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required={!documentId}
            placeholder="Topic (e.g. Organic Chemistry)"
            className="md:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            {[5, 8, 10, 12, 15].map((n) => (
              <option key={n} value={n}>{n} cards</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {documents.length > 0 ? (
            <select
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
            >
              <option value="">Generate from topic</option>
              {documents.map((d) => (
                <option key={d._id} value={d._id}>From notes: {d.title}</option>
              ))}
            </select>
          ) : (
            <div />
          )}
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {generating ? "Creating Deck..." : "Generate Deck"}
          </button>
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {decks.map((deck) => (
          <div
            key={deck._id}
            onClick={() => {
              setActiveDeck(deck);
              setCardIndex(0);
              setFlipped(false);
            }}
            className="cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-indigo-400 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <Layers className="h-5 w-5" />
              </div>
              <button
                onClick={(e) => handleDelete(deck._id, e)}
                className="rounded p-1 text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-3 font-bold text-slate-900 dark:text-white">{deck.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{deck.subject}</p>
            <div className="mt-4 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-300">{deck.cardCount} cards</span>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700">
                {deck.dueCount} due
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
