import React, { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Send, Plus, Trash2, MessageSquare, FileText, Loader2 } from "lucide-react";
import { apiFetch, streamChat } from "../api/client";
import { useAuth } from "../context/AuthContext";
import MarkdownRenderer from "../components/MarkdownRenderer";
import LanguageSelect from "../components/LanguageSelect";
import { VoiceInputButton, SpeakButton } from "../components/VoiceControls";

export default function Chat() {
  const { user, applyReward } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(searchParams.get("thread") || null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState(user?.preferredLanguage || "English");
  const [documents, setDocuments] = useState([]);
  const [documentId, setDocumentId] = useState(searchParams.get("doc") || "");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const loadThreads = async () => {
    try {
      const data = await apiFetch("/chat/threads");
      setThreads(data.threads || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadThreads();
    apiFetch("/documents")
      .then((d) => setDocuments(d.documents || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }
    apiFetch(`/chat/threads/${activeThreadId}`)
      .then((data) => {
        setMessages(data.thread.messages || []);
        if (data.thread.language) setLanguage(data.thread.language);
        if (data.thread.documentId) setDocumentId(data.thread.documentId);
      })
      .catch(() => setActiveThreadId(null));
  }, [activeThreadId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const startNewChat = () => {
    setActiveThreadId(null);
    setMessages([]);
    setError("");
    setSearchParams({});
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    await apiFetch(`/chat/threads/${id}`, { method: "DELETE" });
    setThreads((prev) => prev.filter((t) => t._id !== id));
    if (activeThreadId === id) startNewChat();
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || streaming) return;

    setInput("");
    setError("");
    setStreaming(true);

    setMessages((prev) => [
      ...prev,
      { role: "user", content: text },
      { role: "assistant", content: "" },
    ]);

    try {
      await streamChat({
        message: text,
        threadId: activeThreadId,
        language,
        documentId: documentId || undefined,
        onMeta: ({ threadId }) => {
          setActiveThreadId(threadId);
          setSearchParams({ thread: threadId });
        },
        onChunk: (delta) => {
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = {
              ...copy[copy.length - 1],
              content: (copy[copy.length - 1].content || "") + delta,
            };
            return copy;
          });
        },
        onDone: ({ reward }) => {
          applyReward(reward);
          loadThreads();
        },
        onError: (errMsg) => setError(errMsg),
      });
    } catch (err) {
      setError(err.message);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Thread Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-3 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={startNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
          >
            <Plus className="h-4 w-4" /> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {threads.map((t) => (
            <div
              key={t._id}
              onClick={() => {
                setActiveThreadId(t._id);
                setSearchParams({ thread: t._id });
              }}
              className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${
                activeThreadId === t._id
                  ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span className="truncate">{t.title}</span>
              </div>
              <button
                onClick={(e) => handleDelete(t._id, e)}
                className="opacity-0 group-hover:opacity-100 rounded p-1 text-slate-400 hover:text-rose-600 transition"
                title="Delete chat"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {!threads.length && (
            <p className="p-4 text-center text-xs text-slate-400">Your saved chats appear here</p>
          )}
        </div>
      </aside>

      {/* Main Chat Panel */}
      <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-slate-900 dark:text-white">AI Study Tutor</h1>
            <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              Streaming
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {documents.length > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200">
                <FileText className="h-3.5 w-3.5 text-indigo-500" />
                <select
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  className="bg-transparent focus:outline-none max-w-[140px]"
                >
                  <option value="" className="bg-white dark:bg-slate-800">No notes attached</option>
                  {documents.map((d) => (
                    <option key={d._id} value={d._id} className="bg-white dark:bg-slate-800">{d.title}</option>
                  ))}
                </select>
              </div>
            )}
            <LanguageSelect value={language} onChange={setLanguage} />
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {!messages.length && (
            <div className="flex h-full flex-col items-center justify-center text-center max-w-md mx-auto space-y-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <MessageSquare className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Ask Saarthi anything</h2>
              <p className="text-sm text-slate-500">
                Type or speak your question in {language}. All conversations are automatically saved
                to your account.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {[
                  "Explain Newton's laws with examples",
                  "How does recursion work?",
                  "Give me a quick summary of Photosynthesis",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInput(prompt)}
                    className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                }`}
              >
                {msg.role === "assistant" ? (
                  <>
                    {msg.content ? (
                      <MarkdownRenderer content={msg.content} />
                    ) : (
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
                      </div>
                    )}
                    {msg.content && !streaming && (
                      <div className="mt-2 flex justify-end border-t border-slate-200/70 dark:border-slate-700 pt-1.5">
                        <SpeakButton text={msg.content} language={language} />
                      </div>
                    )}
                  </>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
            </div>
          ))}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="border-t border-slate-100 dark:border-slate-800 p-3 sm:p-4">
          <div className="flex items-center gap-2">
            <VoiceInputButton
              language={language}
              disabled={streaming}
              onTranscript={(text) => setInput((prev) => (prev ? `${prev} ${text}` : text))}
            />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask a question in ${language}...`}
              disabled={streaming}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
