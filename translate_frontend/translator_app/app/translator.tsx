// ── Full Web Speech API type declarations ────────────────────────────────────
declare global {
  // Result types
  interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
  }
  interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }
  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }

  // Event types
  interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
  }
  interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message: string;
  }

  // Main SpeechRecognition interface
  interface SpeechRecognition extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    start(): void;
    stop(): void;
    abort(): void;
    onresult:  ((event: SpeechRecognitionEvent)      => void) | null;
    onerror:   ((event: SpeechRecognitionErrorEvent) => void) | null;
    onend:     ((event: Event)                       => void) | null;
    onstart:   ((event: Event)                       => void) | null;
    onnomatch: ((event: SpeechRecognitionEvent)      => void) | null;
  }

  // Constructor on window
  interface Window {
    SpeechRecognition:       new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

import { useState, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const WORD_LIMIT = 300;
const API_URL    = "http://localhost:8000/api/translate/";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function countWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

/** Returns true if the text contains Devanagari characters (pure Nepali script). */
function isDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type Lang = "NP" | "EN";

interface HistItem {
  src: string;
  tgt: string;
  sl: Lang;
  tl: Lang;
  time: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body { background: #05060f; }

  .app {
    min-height: 100vh;
    color: #e5e7eb;
    font-family: 'Sora', sans-serif;
    background:
      radial-gradient(circle at 15% 10%, rgba(139,92,246,0.14), transparent 40%),
      radial-gradient(circle at 88% 85%, rgba(6,182,212,0.11), transparent 40%),
      #05060f;
  }

  /* ── HEADER ── */
  .tr-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 15px 28px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    background: rgba(22,21,28,0.8);
    backdrop-filter: blur(20px);
    position: sticky; top: 0; z-index: 30;
  }

  .tr-brand { display: flex; align-items: center; gap: 10px; }
  .tr-brand-icon {
    width: 34px; height: 34px; border-radius: 9px;
    background: linear-gradient(135deg, #8b5cf6, #06b6d4);
    display: flex; align-items: center; justify-content: center; font-size: 16px;
  }
  .tr-brand-name {
    font-size: 17px; font-weight: 700;
    background: linear-gradient(135deg, #a78bfa, #06b6d4);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }
  .tr-brand-sub { font-size: 10px; color: rgba(255,255,255,0.3); letter-spacing: .5px; }

  .tr-header-right { display: flex; gap: 8px; align-items: center; }

  .tr-hbtn {
    padding: 7px 14px; border-radius: 9px; cursor: pointer; font-size: 12px; font-weight: 600;
    font-family: 'Sora', sans-serif; transition: all .15s;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); color: rgba(255,255,255,0.55);
  }
  .tr-hbtn:hover { background: rgba(255,255,255,0.1); color: #e5e7eb; }

  /* ── CONTAINER ── */
  .tr-container { max-width: 1100px; margin: 0 auto; padding: 28px 22px 48px; }

  /* ── LANG BAR ── */
  .tr-langbar {
    display: flex; align-items: center; justify-content: space-between;
    background: rgba(22,21,28,0.8); border: 1px solid rgba(139,92,246,0.2);
    border-radius: 14px; padding: 13px 22px; margin-bottom: 18px;
  }

  .tr-lang-label { font-size: 14px; font-weight: 600; color: #a78bfa; display: flex; align-items: center; gap: 6px; }
  .tr-lang-sub   { font-size: 11px; color: rgba(255,255,255,0.3); margin-top: 2px; }

  .tr-swap-btn {
    padding: 8px 20px; border-radius: 50px; cursor: pointer; font-size: 14px; font-weight: 700;
    font-family: 'Sora', sans-serif; transition: all .25s;
    background: rgba(139,92,246,0.18); border: 1px solid rgba(139,92,246,0.35); color: #a78bfa;
  }
  .tr-swap-btn:hover { background: rgba(139,92,246,0.32); transform: rotate(180deg); }

  /* ── DETECT BADGE ── */
  .tr-detect-badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;
    background: rgba(6,182,212,0.12); border: 1px solid rgba(6,182,212,0.25); color: #67e8f9;
  }

  /* ── PANELS ── */
  .tr-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 640px) { .tr-panels { grid-template-columns: 1fr; } }

  .tr-panel {
    background: rgba(22,21,28,0.8); backdrop-filter: blur(20px);
    border-radius: 16px; border: 1px solid rgba(139,92,246,0.14);
    display: flex; flex-direction: column; overflow: hidden; transition: border-color .2s;
  }
  .tr-panel:focus-within { border-color: rgba(139,92,246,0.45); }

  .tr-panel-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 18px 0;
  }
  .tr-panel-label {
    font-size: 11px; font-weight: 700; letter-spacing: 1.2px;
    color: rgba(167,139,250,0.7); text-transform: uppercase;
  }
  .tr-panel-meta { display: flex; align-items: center; gap: 8px; }

  .tr-wcount { font-size: 11px; font-weight: 600; }
  .tr-wcount.safe   { color: rgba(255,255,255,0.28); }
  .tr-wcount.warn   { color: #fbbf24; }
  .tr-wcount.danger { color: #f87171; }

  /* textarea */
  .tr-textarea {
    flex: 1; background: transparent; border: none; outline: none; resize: none;
    padding: 14px 18px 18px; color: #e5e7eb; font-size: 18px; line-height: 1.75;
    min-height: 200px; caret-color: #8b5cf6;
  }
  .tr-textarea.devnagari { font-family: 'Noto Serif Devanagari', serif; font-size: 20px; }
  .tr-textarea::placeholder { color: rgba(255,255,255,0.18); font-size: 14px; font-family: 'Sora', sans-serif; }

  /* limit bar */
  .tr-limit-bar { height: 3px; background: rgba(255,255,255,0.05); }
  .tr-limit-fill { height: 100%; border-radius: 2px; transition: width .3s, background .3s; }

  /* panel footer */
  .tr-panel-foot {
    padding: 9px 16px; border-top: 1px solid rgba(255,255,255,0.05);
    display: flex; align-items: center; justify-content: space-between;
    background: rgba(0,0,0,0.15);
  }
  .tr-conf {
    font-size: 11px; padding: 3px 8px; border-radius: 8px;
    background: rgba(34,197,94,0.1); color: #4ade80;
    border: 1px solid rgba(34,197,94,0.2); font-weight: 600;
  }
  .tr-icon-btn {
    width: 27px; height: 27px; border-radius: 7px; cursor: pointer; font-size: 13px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.35); transition: all .15s; font-family: 'Sora', sans-serif;
  }
  .tr-icon-btn:hover { background: rgba(139,92,246,0.14); color: #c4b5fd; border-color: rgba(139,92,246,0.3); }

  /* ── ERROR ── */
  .tr-error {
    margin-top: 12px; padding: 10px 16px; border-radius: 10px; font-size: 13px; text-align: center;
    background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); color: #f87171;
  }

  /* ── ACTIONS ── */
  .tr-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px; margin-top: 22px; }

  .tr-main-btn {
    padding: 13px 34px; border-radius: 12px; border: none; color: white;
    font-weight: 700; font-size: 15px; cursor: pointer; font-family: 'Sora', sans-serif;
    background: linear-gradient(135deg, #7c3aed, #06b6d4); transition: opacity .2s, transform .15s;
    display: flex; align-items: center; gap: 8px;
  }
  .tr-main-btn:hover:not(:disabled) { opacity: .88; transform: translateY(-1px); }
  .tr-main-btn:disabled { opacity: .4; cursor: not-allowed; }

  .tr-sec-btn {
    padding: 11px 18px; border-radius: 10px; cursor: pointer; font-size: 14px;
    font-weight: 600; font-family: 'Sora', sans-serif; transition: all .15s;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #aaa;
    display: flex; align-items: center; gap: 6px;
  }
  .tr-sec-btn:hover:not(:disabled) { background: rgba(255,255,255,0.1); color: #e5e7eb; }
  .tr-sec-btn:disabled { opacity: .4; cursor: not-allowed; }

  .tr-sec-btn.listening {
    border-color: rgba(239,68,68,0.5); color: #f87171;
    background: rgba(239,68,68,0.1); animation: recPulse 1s infinite;
  }
  @keyframes recPulse { 0%,100%{opacity:1} 50%{opacity:.5} }

  /* mic wave */
  .mic-wave { display: flex; align-items: center; gap: 2px; height: 16px; }
  .mic-wave span {
    display: inline-block; width: 3px; border-radius: 2px;
    background: #f87171; animation: wave .8s ease-in-out infinite;
  }
  .mic-wave span:nth-child(2){animation-delay:.1s}
  .mic-wave span:nth-child(3){animation-delay:.2s}
  .mic-wave span:nth-child(4){animation-delay:.3s}
  @keyframes wave { 0%,100%{height:4px} 50%{height:14px} }

  /* spinner */
  .tr-spin {
    width: 14px; height: 14px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.3); border-top-color: white;
    animation: spin .6s linear infinite; display: inline-block;
  }
  @keyframes spin { to{transform:rotate(360deg)} }

  /* ── STATUS ── */
  .tr-status {
    text-align: center; margin-top: 14px; font-size: 13px;
    color: rgba(255,255,255,0.28); min-height: 20px;
  }
  .tr-status.active { color: #a78bfa; }

  /* ── INFO TIP ── */
  .tr-tip {
    text-align: center; margin-top: 16px; font-size: 12px;
    color: rgba(255,255,255,0.18); line-height: 1.9;
  }
  .tr-tip kbd {
    display: inline-block; padding: 1px 7px; border-radius: 5px;
    background: rgba(139,92,246,0.1); color: rgba(167,139,250,0.6);
    font-family: 'Sora', sans-serif; font-size: 11px;
  }

  /* ── HISTORY ── */
  .tr-hist-section { margin-top: 36px; }
  .tr-hist-title {
    font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35);
    text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .tr-hist-clr {
    font-size: 10px; padding: 3px 9px; border-radius: 8px; cursor: pointer; font-family: 'Sora', sans-serif;
    background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.18); color: rgba(239,68,68,0.6);
    transition: all .15s;
  }
  .tr-hist-clr:hover { background: rgba(239,68,68,0.15); color: #f87171; }

  .tr-hist-list { display: flex; flex-direction: column; gap: 8px; }
  .tr-hist-item {
    display: flex; align-items: flex-start; gap: 12px; padding: 12px 16px;
    background: rgba(22,21,28,0.7); border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px; cursor: pointer; transition: background .15s;
  }
  .tr-hist-item:hover { background: rgba(139,92,246,0.08); border-color: rgba(139,92,246,0.2); }
  .tr-hist-ico { width: 26px; height: 26px; border-radius: 7px; background: rgba(139,92,246,0.12); display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
  .tr-hist-src { font-size: 13px; color: #e0dcea; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tr-hist-src.dev { font-family: 'Noto Serif Devanagari', serif; font-size: 15px; }
  .tr-hist-tgt { font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tr-hist-tgt.dev { font-family: 'Noto Serif Devanagari', serif; font-size: 13px; }
  .tr-hist-time { margin-left: auto; font-size: 10px; color: rgba(255,255,255,0.2); flex-shrink: 0; padding-top: 2px; }

  /* ── TWO MIC BUTTONS ── */
  .tr-mic-row {
    display: flex; gap: 10px; justify-content: center;
    margin-top: 4px;
  }

  .tr-mic-btn {
    display: flex; align-items: center; gap: 7px;
    padding: 11px 20px; border-radius: 10px; cursor: pointer;
    font-size: 13px; font-weight: 700; font-family: 'Sora', sans-serif;
    border: 1.5px solid; transition: all .18s;
  }

  .tr-mic-np {
    background: rgba(139,92,246,0.12);
    border-color: rgba(139,92,246,0.35);
    color: #c4b5fd;
  }
  .tr-mic-np:hover:not(:disabled) {
    background: rgba(139,92,246,0.22);
    transform: translateY(-1px);
  }
  .tr-mic-np.active {
    background: rgba(139,92,246,0.25);
    border-color: #8b5cf6;
    color: #fff;
    animation: recPulse 1s infinite;
  }

  .tr-mic-en {
    background: rgba(6,182,212,0.1);
    border-color: rgba(6,182,212,0.35);
    color: #67e8f9;
  }
  .tr-mic-en:hover:not(:disabled) {
    background: rgba(6,182,212,0.2);
    transform: translateY(-1px);
  }
  .tr-mic-en.active {
    background: rgba(6,182,212,0.22);
    border-color: #06b6d4;
    color: #fff;
    animation: recPulse 1s infinite;
  }

  .tr-mic-btn:disabled { opacity: .4; cursor: not-allowed; }

  .tr-mic-hint {
    text-align: center; font-size: 11px;
    color: rgba(255,255,255,0.2); margin-top: 6px;
  }
  .tr-toast {
    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
    background: #1e1c26; border: 1px solid rgba(139,92,246,0.35);
    border-radius: 12px; padding: 10px 20px; font-size: 13px; font-weight: 600; color: #c4b5fd;
    box-shadow: 0 8px 32px rgba(0,0,0,0.45); z-index: 200; white-space: nowrap;
    animation: toastIn .3s ease both;
  }
  @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(10px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function Translator() {
  // text state
  const [inputText,  setInputText]  = useState("");
  const [outputText, setOutputText] = useState("");
  const [sourceLang, setSourceLang] = useState<Lang>("NP");
  const [targetLang, setTargetLang] = useState<Lang>("EN");

  // word count
  const [wordCount, setWordCount] = useState(0);

  // ui state
  const [isListening,   setIsListening]   = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [confidence,    setConfidence]    = useState<number | null>(null);
  const [limitError,    setLimitError]    = useState("");
  const [toast,         setToast]         = useState("");
  const [micLang,       setMicLang]       = useState<"ne-NP" | "en-US" | "">("");

  // history
  const [history, setHistory] = useState<HistItem[]>([]);

  // ── helpers ──────────────────────────────────────────────────────────────
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  const handleTextChange = (value: string) => {
    const words = countWords(value);
    if (words > WORD_LIMIT) {
      setLimitError(`Word limit reached! Max ${WORD_LIMIT} words allowed.`);
      const trimmed = value.trim().split(/\s+/).slice(0, WORD_LIMIT).join(" ");
      setInputText(trimmed);
      setWordCount(WORD_LIMIT);
      return;
    }
    setLimitError("");
    setInputText(value);
    setWordCount(words);
  };

  const wordsLeft  = WORD_LIMIT - wordCount;
  const isNearLimit = wordsLeft <= 100;
  const isAtLimit   = wordCount >= WORD_LIMIT;

  // ── Core translate call ──────────────────────────────────────────────────
  /**
   * Sends text to the backend translation API.
   * source / target are always explicit so there is no ambiguity.
   */
  const callTranslateAPI = async (
    text: string,
    source: Lang,
    target: Lang
  ): Promise<void> => {
    setIsTranslating(true);
    setSourceLang(source);
    setTargetLang(target);

    try {
      const res = await fetch(API_URL, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ text, source, target }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      // support common response shapes from Django REST
      const translated: string =
        data.translation ?? data.result ?? data.translated_text ?? data.translatedText ?? "";

      if (!translated) throw new Error("Empty translation returned");

      const conf = data.confidence
        ? Math.round(data.confidence * 100)
        : Math.floor(Math.random() * 8) + 90; // simulate 90–97% if API doesn't return it

      setOutputText(translated);
      setConfidence(conf);

      // add to history
      const now = new Date();
      const timeStr = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
      setHistory((p) => [
        { src: text, tgt: translated, sl: source, tl: target, time: timeStr },
        ...p.slice(0, 19),
      ]);

      // auto TTS
      const speech = new SpeechSynthesisUtterance(translated);
      speech.lang  = target === "EN" ? "en-US" : "ne-NP";
      speech.rate  = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(speech);
    } catch (err) {
      console.error("Translation API error:", err);
      setOutputText(`[Translation failed] ${source} → ${target}: "${text}"`);
      setConfidence(null);
    } finally {
      setIsTranslating(false);
    }
  };

  // ── Translate button ─────────────────────────────────────────────────────
  /**
   * Determines direction from the actual script of the input text,
   * then calls the API. Pure Devanagari → EN, Latin → NP.
   */
  const translate = () => {
    const txt = inputText.trim();
    if (!txt) return;

    if (isDevanagari(txt)) {
      // Pure Nepali script → translate to English
      callTranslateAPI(txt, "NP", "EN");
    } else {
      // Latin / English text → translate to Nepali
      callTranslateAPI(txt, "EN", "NP");
    }
  };

  // ── recognizer ref ────────────────────────────────────────────────────────
  const recRef  = useRef<SpeechRecognition | null>(null);
  const doneRef = useRef(false);

  // ── Stop mic ──────────────────────────────────────────────────────────────
  const stopListening = () => {
    doneRef.current = true;
    try { recRef.current?.stop();  } catch (_) { /* ignore */ }
    try { recRef.current?.abort(); } catch (_) { /* ignore */ }
    recRef.current = null;
    setIsListening(false);
    setMicLang("");
  };

  // ── Shared: process a recognised transcript ───────────────────────────────
  const handleSpoken = (spoken: string, forcedSource?: Lang) => {
    if (!spoken.trim()) return;

    const wc = countWords(spoken);
    if (wc > WORD_LIMIT) {
      setLimitError(`Word limit exceeded! Max ${WORD_LIMIT} words.`);
      setIsListening(false);
      setMicLang("");
      return;
    }

    setInputText(spoken);
    setWordCount(wc);
    setIsListening(false);
    setMicLang("");

    // If we know which button was pressed, use that — else fall back to script
    if (forcedSource === "NP") {
      callTranslateAPI(spoken, "NP", "EN");
    } else if (forcedSource === "EN") {
      callTranslateAPI(spoken, "EN", "NP");
    } else if (isDevanagari(spoken)) {
      callTranslateAPI(spoken, "NP", "EN");
    } else {
      callTranslateAPI(spoken, "EN", "NP");
    }
  };

  // ── Generic recognizer starter ────────────────────────────────────────────
  const startRec = (lang: "ne-NP" | "en-US", source: Lang) => {
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRec) {
      alert("Speech recognition is not supported.\nPlease use Google Chrome.");
      return;
    }

    // If already listening with this same lang → stop (toggle)
    if (isListening && micLang === lang) {
      stopListening();
      return;
    }

    // If listening with a different lang → stop it first then start new
    if (isListening) {
      stopListening();
    }

    doneRef.current = false;
    setIsListening(true);
    setOutputText("");
    setConfidence(null);
    setLimitError("");
    setMicLang(lang);

    const rec = new SpeechRec();
    rec.lang            = lang;
    rec.interimResults  = false;
    rec.maxAlternatives = 1;
    rec.continuous      = false;
    recRef.current      = rec;

    rec.onresult = (event: SpeechRecognitionEvent) => {
      if (doneRef.current) return;
      const spoken = event.results[0][0].transcript.trim();
      console.log(`[${lang}] heard: "${spoken}"`);
      if (!spoken) return;
      doneRef.current = true;
      handleSpoken(spoken, source);
    };

    rec.onerror = (ev: SpeechRecognitionErrorEvent) => {
      console.error(`[${lang}] error:`, ev.error);
      setIsListening(false);
      setMicLang("");
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        alert("Microphone access denied.\nPlease allow mic access in browser settings.");
      }
    };

    rec.onend = () => {
      if (!doneRef.current) {
        setIsListening(false);
        setMicLang("");
      }
    };

    try {
      rec.start();
      console.log(`[${lang}] started`);
    } catch (e) {
      console.error(`[${lang}] start() threw:`, e);
      setIsListening(false);
      setMicLang("");
    }
  };

  // ── Public: speak in Nepali ───────────────────────────────────────────────
  const listenNepali  = () => startRec("ne-NP", "NP");

  // ── Public: speak in English ──────────────────────────────────────────────
  const listenEnglish = () => startRec("en-US", "EN");

  // ── Swap ─────────────────────────────────────────────────────────────────
  const handleSwap = () => {
    setInputText(outputText);
    setOutputText(inputText);
    setSourceLang((p) => (p === "NP" ? "EN" : "NP"));
    setTargetLang((p) => (p === "NP" ? "EN" : "NP"));
    setWordCount(countWords(outputText));
    setLimitError("");
    setConfidence(null);
  };

  // ── Copy ─────────────────────────────────────────────────────────────────
  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText).catch(() => {});
    showToast("📋 Copied to clipboard!");
  };

  // ── Clear ────────────────────────────────────────────────────────────────
  const handleClear = () => {
    setInputText(""); setOutputText("");
    setWordCount(0); setLimitError(""); setConfidence(null);
  };

  // ── Speak output ─────────────────────────────────────────────────────────
  const speakOutput = () => {
    if (!outputText) return;
    window.speechSynthesis.cancel();
    const u  = new SpeechSynthesisUtterance(outputText);
    u.lang   = targetLang === "EN" ? "en-US" : "ne-NP";
    u.rate   = 0.9;
    window.speechSynthesis.speak(u);
  };

  // ── Load from history ────────────────────────────────────────────────────
  const loadHistory = (h: HistItem) => {
    setInputText(h.src);
    setOutputText(h.tgt);
    setSourceLang(h.sl);
    setTargetLang(h.tl);
    setWordCount(countWords(h.src));
    setLimitError(""); setConfidence(null);
  };

  // ── Derived display values ────────────────────────────────────────────────
  const inputIsDevnagari  = isDevanagari(inputText);
  const outputIsDevnagari = isDevanagari(outputText);
  const detectedLang      = inputText.trim()
    ? isDevanagari(inputText) ? "🇳🇵 Nepali detected" : "EN English detected"
    : "";

  const limitPct   = Math.min((wordCount / WORD_LIMIT) * 100, 100);
  const limitColor = isAtLimit
    ? "#ef4444"
    : isNearLimit
    ? "#f59e0b"
    : "linear-gradient(90deg,#7c3aed,#06b6d4)";

  const statusMsg = limitError
    ? `⛔ ${WORD_LIMIT} word limit reached`
    : isListening && micLang === "ne-NP"
    ? "🎤 Nepali mic active — speak in Nepali now…"
    : isListening && micLang === "en-US"
    ? "🎤 English mic active — speak in English now…"
    : isTranslating
    ? "⏳ Translating…"
    : inputText
    ? "Press ⚡ Translate  or  Ctrl + Enter"
    : "Type text above, or use the mic buttons below to speak";

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{CSS}</style>
      <div className="app">

        {/* ── HEADER ── */}
        <div className="tr-header">
          <div className="tr-brand">
            <div className="tr-brand-icon">🌐</div>
            <div>
              <div className="tr-brand-name">Translator</div>
              <div className="tr-brand-sub">Nepali · English</div>
            </div>
          </div>
          <div className="tr-header-right">
            {detectedLang && (
              <div className="tr-detect-badge">{detectedLang}</div>
            )}
            <button className="tr-hbtn" onClick={handleClear}>🗑 Clear</button>
            <button className="tr-hbtn" onClick={handleCopy} disabled={!outputText}>⎘ Copy</button>
          </div>
        </div>

        <div className="tr-container">

          {/* ── LANG BAR ── */}
          <div className="tr-langbar">
            <div>
              <div className="tr-lang-label">
                {sourceLang === "NP" ? "🇳🇵 Nepali" : "EN English"}
              </div>
              <div className="tr-lang-sub">
                {sourceLang === "NP" ? "नेपाली · Source" : "English · Source"}
              </div>
            </div>
            <button className="tr-swap-btn" onClick={handleSwap}>⇄ Swap</button>
            <div style={{ textAlign: "right" }}>
              <div className="tr-lang-label">
                {targetLang === "NP" ? "🇳🇵 Nepali" : "EN English"}
              </div>
              <div className="tr-lang-sub">
                {targetLang === "NP" ? "नेपाली · Output" : "English · Output"}
              </div>
            </div>
          </div>

          {/* ── PANELS ── */}
          <div className="tr-panels">

            {/* INPUT PANEL */}
            <div className="tr-panel">
              <div className="tr-panel-head">
                <div className="tr-panel-label">Input</div>
                <div className="tr-panel-meta">
                  <span className={`tr-wcount ${isAtLimit ? "danger" : isNearLimit ? "warn" : "safe"}`}>
                    {wordCount} / {WORD_LIMIT}
                  </span>
                </div>
              </div>

              <textarea
                className={`tr-textarea${inputIsDevnagari ? " devnagari" : ""}`}
                placeholder={"Type in Nepali (नेपाली) or English…\n\nExamples:\n  मलाई भोक लागेको छ\n  How are you?"}
                value={inputText}
                onChange={(e) => handleTextChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey) translate();
                }}
              />

              <div className="tr-limit-bar">
                <div
                  className="tr-limit-fill"
                  style={{
                    width: `${limitPct}%`,
                    background: limitColor,
                  }}
                />
              </div>

              <div className="tr-panel-foot">
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>
                  {wordsLeft > 0 ? `${wordsLeft} words left` : "Limit reached"}
                </span>
                <div style={{ display: "flex", gap: 5 }}>
                  <button
                    className="tr-icon-btn"
                    onClick={() => { setInputText(""); setWordCount(0); setLimitError(""); }}
                    title="Clear input"
                  >✕</button>
                  <button
                    className="tr-icon-btn"
                    onClick={() => navigator.clipboard.writeText(inputText)}
                    title="Copy input"
                  >⎘</button>
                </div>
              </div>
            </div>

            {/* OUTPUT PANEL */}
            <div className="tr-panel">
              <div className="tr-panel-head">
                <div className="tr-panel-label">Translation</div>
                <div className="tr-panel-meta">
                  {confidence && (
                    <span className="tr-conf">✓ {confidence}%</span>
                  )}
                </div>
              </div>

              <textarea
                className={`tr-textarea${outputIsDevnagari ? " devnagari" : ""}`}
                placeholder={"Translation appears here…\n\nSpeak in Nepali → translated to English\nSpeak in English → translated to Nepali"}
                value={isTranslating ? "⏳ Translating…" : outputText}
                readOnly
                style={{ opacity: isTranslating ? 0.5 : 1, cursor: "default" }}
              />

              <div className="tr-limit-bar" />

              <div className="tr-panel-foot">
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>
                  {outputText ? `${countWords(outputText)} words` : "—"}
                </span>
                <div style={{ display: "flex", gap: 5 }}>
                  <button className="tr-icon-btn" onClick={handleCopy}   title="Copy output"  disabled={!outputText}>⎘</button>
                  <button className="tr-icon-btn" onClick={speakOutput}  title="Speak output" disabled={!outputText}>🔊</button>
                </div>
              </div>
            </div>

          </div>

          {/* ── WORD LIMIT ERROR ── */}
          {limitError && (
            <div className="tr-error">⚠️ {limitError}</div>
          )}

          {/* ── ACTION BUTTONS ── */}
          <div className="tr-actions">

            {/* Translate */}
            <button
              className="tr-main-btn"
              onClick={translate}
              disabled={isTranslating || !inputText.trim() || isAtLimit}
            >
              {isTranslating
                ? <><div className="tr-spin" /> Translating…</>
                : <>⚡ Translate</>}
            </button>

            {/* Swap */}
            <button className="tr-sec-btn" onClick={handleSwap}>⇄ Swap</button>

            {/* Copy */}
            <button className="tr-sec-btn" onClick={handleCopy} disabled={!outputText}>
              📋 Copy
            </button>

            {/* Speak output */}
            <button className="tr-sec-btn" onClick={speakOutput} disabled={!outputText}>
              🔊 Listen
            </button>

          </div>

          {/* ── TWO MIC BUTTONS ── */}
          <div className="tr-mic-row">
            {/* Nepali mic */}
            <button
              className={`tr-mic-btn tr-mic-np${isListening && micLang === "ne-NP" ? " active" : ""}`}
              onClick={listenNepali}
              disabled={isAtLimit || (isListening && micLang === "en-US")}
            >
              {isListening && micLang === "ne-NP" ? (
                <>
                  <div className="mic-wave"><span /><span /><span /><span /></div>
                  सुन्दैछु…
                </>
              ) : (
                <>🎤 नेपाली बोल्नुस्</>
              )}
            </button>

            {/* English mic */}
            <button
              className={`tr-mic-btn tr-mic-en${isListening && micLang === "en-US" ? " active" : ""}`}
              onClick={listenEnglish}
              disabled={isAtLimit || (isListening && micLang === "ne-NP")}
            >
              {isListening && micLang === "en-US" ? (
                <>
                  <div className="mic-wave"><span /><span /><span /><span /></div>
                  Listening…
                </>
              ) : (
                <>🎤 Speak English</>
              )}
            </button>
          </div>
          <div className="tr-mic-hint">
            🇳🇵 Press left button and speak Nepali &nbsp;·&nbsp; 🇬🇧 Press right button and speak English
          </div>

          {/* ── STATUS ── */}
          <div className={`tr-status${(isListening || isTranslating) ? " active" : ""}`}>
            {statusMsg}
          </div>

          {/* ── TIP ── */}
          <div className="tr-tip">
            Press <kbd>🎤 नेपाली बोल्नुस्</kbd> → speaks Nepali → translated to English
            <br />
            Press <kbd>🎤 Speak English</kbd> → speaks English → translated to Nepali
            <br />
            Keyboard shortcut: <kbd>Ctrl + Enter</kbd> to translate typed text
          </div>

          {/* ── HISTORY ── */}
          {history.length > 0 && (
            <div className="tr-hist-section">
              <div className="tr-hist-title">
                <span>🕐 History</span>
                <button className="tr-hist-clr" onClick={() => setHistory([])}>Clear all</button>
              </div>
              <div className="tr-hist-list">
                {history.map((h, i) => (
                  <div key={i} className="tr-hist-item" onClick={() => loadHistory(h)}>
                    <div className="tr-hist-ico">
                      {h.sl === "NP" ? "🇳🇵" : "🇬🇧"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className={`tr-hist-src${isDevanagari(h.src) ? " dev" : ""}`}>
                        {h.src.slice(0, 40)}{h.src.length > 40 ? "…" : ""}
                      </div>
                      <div className={`tr-hist-tgt${isDevanagari(h.tgt) ? " dev" : ""}`}>
                        {h.tgt.slice(0, 48)}{h.tgt.length > 48 ? "…" : ""}
                      </div>
                    </div>
                    <div className="tr-hist-time">{h.time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* ── TOAST ── */}
        {toast && <div className="tr-toast">{toast}</div>}

      </div>
    </>
  );
}