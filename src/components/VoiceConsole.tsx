"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, AlertCircle } from "lucide-react";

interface Props {
  transcript: string;
  onTranscript: (t: string) => void;
  onProcess: (t: string) => void;
  notice: string;
}

const SAMPLES = [
  "Ramesh ko 2 kilo chini, ek packet Tata namak aur aadha litre tel ka bill bana do",
  "3 kilo basmati chawal, do packet Maggi aur 1 kilo toor dal",
  "Sharma ji ke khata mein 500 rupaye udhaar likh do",
  "Priya ne 1200 rupaye jama kar diye hain, balance update karo",
];

export default function VoiceConsole({ transcript, onTranscript, onProcess, notice }: Props) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [lang, setLang] = useState<"en-IN" | "hi-IN">("en-IN");
  const [error, setError] = useState("");
  const recRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    const rec = new SR();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = (e: SpeechRecognitionEvent) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
      }
      onTranscript(text);
    };
    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      setError(e.error || "speech error");
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
    };
    recRef.current = rec;
    return () => {
      try {
        rec.abort();
      } catch {
        // ignore
      }
    };
  }, [lang, onTranscript]);

  const toggle = () => {
    setError("");
    if (!recRef.current) return;
    if (listening) {
      try {
        recRef.current.stop();
      } catch {
        // ignore
      }
      setListening(false);
    } else {
      try {
        recRef.current.lang = lang;
        recRef.current.start();
        setListening(true);
      } catch (e) {
        setError("Could not start microphone");
        setListening(false);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-soft p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-emeraldDeep">Voice Console</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setLang("en-IN")}
            className={`px-3 py-1 rounded-full text-sm ${lang === "en-IN" ? "bg-emeraldDeep text-white" : "bg-slate-100"}`}
          >
            Hinglish
          </button>
          <button
            onClick={() => setLang("hi-IN")}
            className={`px-3 py-1 rounded-full text-sm ${lang === "hi-IN" ? "bg-emeraldDeep text-white" : "bg-slate-100"}`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {!supported && (
        <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2 text-sm">
          <AlertCircle size={16} />
          <span>Speech recognition not supported in this browser. Use editable command or sample chips.</span>
        </div>
      )}

      {error && (
        <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-2">{error}</div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          disabled={!supported}
          className={`w-16 h-16 rounded-full flex items-center justify-center text-white ${
            listening ? "bg-saffron pulse-mic" : "bg-emeraldDeep"
          } ${!supported ? "opacity-50 cursor-not-allowed" : ""}`}
          aria-label="Speak order"
        >
          {listening ? <MicOff size={28} /> : <Mic size={28} />}
        </button>
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-700">Boliye / Speak Order</p>
          <p className="text-xs text-slate-500">
            {listening ? "Listening..." : "Tap mic, or dictate via Wispr Flow, or edit below."}
          </p>
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-600">Live transcript / command</label>
        <textarea
          value={transcript}
          onChange={(e) => onTranscript(e.target.value)}
          rows={3}
          className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
          placeholder="Speak, dictate via Wispr Flow, or edit command..."
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onProcess(transcript)}
          className="px-4 py-2 rounded-lg bg-emeraldDeep text-white text-sm font-medium"
        >
          Process Command
        </button>
      </div>

      <div>
        <p className="text-xs font-medium text-slate-600 mb-1">Try Sample Voice Commands</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLES.map((s, i) => (
            <button
              key={i}
              onClick={() => {
                onTranscript(s);
                onProcess(s);
              }}
              className="text-xs bg-slate-100 hover:bg-saffron/20 border border-slate-200 rounded-full px-3 py-1 text-left"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {notice && <div className="text-sm text-emeraldDeep bg-emerald-50 border border-emerald-200 rounded-lg p-2">{notice}</div>}
    </div>
  );
}
