import React, { useEffect, useState, useRef } from "react";
import { Bookmark, Search, Trash2, Loader2 } from "lucide-react";
import { apiFetch } from "../api/client";
import MarkdownRenderer from "../components/MarkdownRenderer";

const FILTERS = ["all", "syllabus", "essay", "code", "study-plan", "ask", "doubt", "note-summary"];

export default function Library() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const contentCache = useRef(new Map());

  const load = async (filterType = type, query = q) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterType !== "all") params.set("type", filterType);
      if (query.trim()) params.set("q", query.trim());
      const data = await apiFetch(`/library?${params.toString()}`);
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const handleSelect = async (item) => {
    if (contentCache.current.has(item._id)) {
      setSelected(contentCache.current.get(item._id));
      return;
    }
    setSelected({ ...item, content: "" });
    setDetailLoading(true);
    try {
      const data = await apiFetch(`/library/${item._id}`);
      contentCache.current.set(item._id, data.item);
      setSelected(data.item);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    await apiFetch(`/library/${id}`, { method: "DELETE" });
    contentCache.current.delete(id);
    setItems((prev) => prev.filter((i) => i._id !== id));
    if (selected?._id === id) setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Saved Library</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Browse, search, and revisit your saved essays, syllabi, doubts, code explanations, and note summaries.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(type, q);
          }}
          className="relative flex-1 min-w-[220px]"
        >
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search saved items..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-9 pr-4 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </form>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setType(f)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                type === f
                  ? "bg-indigo-600 text-white"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              {f.replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            </div>
          ) : items.length ? (
            items.map((item) => (
              <div
                key={item._id}
                onClick={() => handleSelect(item)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  selected?._id === item._id
                    ? "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/40"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">
                      {item.type}
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">{item.title}</h3>
                  </div>
                  <button
                    onClick={(e) => handleDelete(item._id, e)}
                    className="rounded p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {item.preview || item.content?.slice(0, 140)}
                </p>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-400">
              <Bookmark className="mx-auto h-8 w-8 mb-2 opacity-50" />
              No saved items yet.
            </div>
          )}
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          {selected ? (
            <div className="space-y-3">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400">{selected.type}</span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{selected.title}</h2>
              </div>
              {detailLoading ? (
                <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-indigo-500" /> Loading content...
                </div>
              ) : (
                <div className="overflow-y-auto max-h-[520px] pr-1">
                  <MarkdownRenderer content={selected.content} />
                </div>
              )}
            </div>
          ) : (
            <div className="py-24 text-center text-sm text-slate-400">
              Select a saved item on the left to read it here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
