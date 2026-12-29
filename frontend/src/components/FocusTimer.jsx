import React, { useEffect, useState } from "react";
import { Timer, Play, Pause, RotateCcw } from "lucide-react";

const DEFAULT_MINUTES = 25;

export default function FocusTimer() {
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MINUTES * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return DEFAULT_MINUTES * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="mx-3 mt-3 rounded-2xl border-2 border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3">
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
        <span className="inline-flex items-center gap-1">
          <Timer className="h-3.5 w-3.5" /> Focus Sprint
        </span>
        <span className="font-mono text-sm text-slate-900 dark:text-amber-200">
          {mins}:{secs}
        </span>
      </div>
      <div className="mt-2 flex gap-1.5">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-bold text-white transition ${
            running ? "bg-orange-500 hover:bg-orange-400" : "bg-emerald-500 hover:bg-emerald-400"
          }`}
        >
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {running ? "Pause" : "Start"}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(DEFAULT_MINUTES * 60);
          }}
          className="rounded-xl bg-white dark:bg-slate-800 px-2.5 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-amber-200 dark:border-slate-700"
          title="Reset 25:00"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
