import React, { useState, useRef } from "react";
import { Mic, MicOff, Volume2, Square } from "lucide-react";

const LANG_MAP = {
  English: "en-IN",
  Hindi: "hi-IN",
  Hinglish: "en-IN",
  German: "de-DE",
  Spanish: "es-ES",
  Bengali: "bn-IN",
  Tamil: "ta-IN",
  Telugu: "te-IN",
  Marathi: "mr-IN",
  Gujarati: "gu-IN",
};

export function VoiceInputButton({ onTranscript, language = "English", disabled = false }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const toggle = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = LANG_MAP[language] || "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript && onTranscript) onTranscript(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      title={listening ? "Stop voice input" : "Speak your question"}
      className={`inline-flex items-center justify-center rounded-xl p-2.5 transition ${
        listening
          ? "bg-rose-500 text-white animate-pulse"
          : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
      }`}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </button>
  );
}

export function SpeakButton({ text, language = "English" }) {
  const [speaking, setSpeaking] = useState(false);

  const toggle = () => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const clean = (text || "").replace(/[#*`$_~>-]/g, " ").replace(/\s+/g, " ").trim();
    if (!clean) return;
    const utterance = new SpeechSynthesisUtterance(clean.slice(0, 1200));
    utterance.lang = LANG_MAP[language] || "en-IN";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      title={speaking ? "Stop reading" : "Read aloud"}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition"
    >
      {speaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {speaking ? "Stop" : "Listen"}
    </button>
  );
}
