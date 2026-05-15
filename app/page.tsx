"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import AIAvatar from "@/components/AIAvatar";
import VoiceControl from "@/components/VoiceControl";
import ChatMessage from "@/components/ChatMessage";
import BottomNav from "@/components/BottomNav";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

// Detect dialect from text
function detectDialect(text: string): string {
  const saudiMarkers = ["وش", "ايش", "كيفك", "شلونك", "وين", "ليش", "زين", "عاد", "بعدين", "يبغى", "ابغى", "هلا", "والله"];
  const egyptianMarkers = ["ازيك", "عامل", "إيه", "فين", "ليه", "مش", "كده", "بقى", "طب", "يلا", "خلاص", "ده", "دي"];
  const gulfMarkers = ["شخبارك", "وايد", "شوي", "الحين", "ماكو", "اكو", "يبي"];

  const lower = text.toLowerCase();
  let saudi = 0, egyptian = 0, gulf = 0;

  saudiMarkers.forEach(m => { if (lower.includes(m)) saudi++; });
  egyptianMarkers.forEach(m => { if (lower.includes(m)) egyptian++; });
  gulfMarkers.forEach(m => { if (lower.includes(m)) gulf++; });

  if (egyptian > saudi && egyptian > gulf) return "ar-EG";
  if (gulf > saudi) return "ar-KW";
  return "ar-SA";
}

// Speak text using Web Speech API
function speakText(text: string, lang: string, onEnd?: () => void) {
  if (typeof window === "undefined") return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Try to find a matching voice
  const voices = window.speechSynthesis.getVoices();
  const matchingVoice = voices.find(v =>
    v.lang.startsWith(lang.split("-")[0]) &&
    (lang === "ar-SA" ? v.lang.includes("SA") || v.lang.includes("sa") : true)
  ) || voices.find(v => v.lang.startsWith(lang.split("-")[0]));

  if (matchingVoice) {
    utterance.voice = matchingVoice;
  }

  if (onEnd) utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [language, setLanguage] = useState<"ar" | "en">("ar");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [activeTab, setActiveTab] = useState("assistant");
  const [textInput, setTextInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<Message[]>([]);

  // Keep ref in sync
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load voices
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Initial greeting
  useEffect(() => {
    if (!isLoading) {
      const greeting: Message = {
        role: "assistant",
        content: language === "ar"
          ? "أهلاً وسهلاً! أنا مساعدك الذكي في الكلية التطبيقية بجامعة القصيم 🎓\n\nتحدث معي بالصوت، وسأساعدك في جميع استفساراتك عن التخصصات والقبول والخدمات الجامعية.\n\nالمايكروفون جاهز... تفضل بسؤالك! 🎤"
          : "Welcome! I'm your AI assistant at the Applied College, Qassim University 🎓\n\nSpeak to me using the microphone, and I'll help you with all your inquiries about specializations, admission, and university services.\n\nMicrophone is ready... Ask your question! 🎤",
        timestamp: new Date(),
      };
      setMessages([greeting]);

      // Speak greeting
      setTimeout(() => {
        setIsSpeaking(true);
        speakText(greeting.content, language === "ar" ? "ar-SA" : "en-US", () => {
          setIsSpeaking(false);
        });
      }, 500);
    }
  }, [isLoading, language]);

  const sendMessage = useCallback(async (userText: string) => {
    if (!userText.trim() || isThinking) return;

    const userMessage: Message = {
      role: "user",
      content: userText.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsThinking(true);
    window.speechSynthesis.cancel();
    setIsSpeaking(false);

    try {
      const apiMessages = [...messagesRef.current, userMessage]
        .filter(m => m.role === "user" || m.role === "assistant")
        .slice(-10) // Keep last 10 messages for context
        .map(m => ({ role: m.role, content: m.content }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          language,
        }),
      });

      const data = await response.json();

      if (data.error) throw new Error(data.error);

      const assistantMessage: Message = {
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsThinking(false);

      // Detect dialect and speak
      const dialect = language === "en" ? "en-US" : detectDialect(userText);
      setIsSpeaking(true);
      speakText(data.message, dialect, () => {
        setIsSpeaking(false);
      });

    } catch (error) {
      console.error("Error:", error);
      const errorMsg: Message = {
        role: "assistant",
        content: language === "ar"
          ? "عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى."
          : "Sorry, a connection error occurred. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
      setIsThinking(false);
    }
  }, [isThinking, language]);

  const handleTranscript = useCallback((text: string) => {
    sendMessage(text);
  }, [sendMessage]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      sendMessage(textInput);
      setTextInput("");
    }
  };

  const toggleLanguage = () => {
    const newLang = language === "ar" ? "en" : "ar";
    setLanguage(newLang);
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} language={language} />;
  }

  return (
    <div
      className="fixed inset-0 flex flex-col"
      style={{ background: "#020b18", direction: language === "ar" ? "rtl" : "ltr" }}
    >
      <div className="stars-bg" />

      {/* ── TOP HEADER ── */}
      <header
        className="relative z-10 flex items-center justify-between px-4 py-2 flex-shrink-0"
        style={{
          background: "rgba(2,11,24,0.9)",
          borderBottom: "1px solid rgba(0,212,255,0.1)",
          backdropFilter: "blur(10px)",
          minHeight: 48,
        }}
      >
        {/* Left: Language toggle */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105"
          style={{
            background: "rgba(0,212,255,0.08)",
            border: "1px solid rgba(0,212,255,0.25)",
            color: "#00d4ff",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          {language === "ar" ? "English" : "عربي"}
        </button>

        {/* Center/Right: University name */}
        <div
          className="flex items-center gap-2"
          style={{ direction: "rtl" }}
        >
          <div className="text-right">
            <div
              className="font-bold leading-tight"
              style={{ color: "#00d4ff", fontSize: 13, textShadow: "0 0 8px rgba(0,212,255,0.4)" }}
            >
              {language === "ar" ? "الكلية التطبيقية" : "Applied College"}
            </div>
            <div className="text-xs" style={{ color: "#64748b", fontSize: 10 }}>
              {language === "ar" ? "جامعة القصيم" : "Qassim University"}
            </div>
          </div>
          {/* Logo circle */}
          <div
            className="flex items-center justify-center rounded-full flex-shrink-0"
            style={{
              width: 34,
              height: 34,
              background: "linear-gradient(135deg, rgba(0,212,255,0.15), rgba(124,58,237,0.15))",
              border: "1.5px solid rgba(0,212,255,0.35)",
              boxShadow: "0 0 10px rgba(0,212,255,0.2)",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="1.5">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="relative z-10 flex-1 flex flex-col overflow-hidden">

        {/* AI Avatar section */}
        <div className="flex flex-col items-center pt-4 pb-2 flex-shrink-0">
          <AIAvatar
            isListening={isListening}
            isSpeaking={isSpeaking}
            isThinking={isThinking}
          />
          <h1
            className="mt-2 font-bold text-lg"
            style={{ color: "#00d4ff", textShadow: "0 0 12px rgba(0,212,255,0.4)" }}
          >
            {language === "ar" ? "مساعد الطالب" : "Student Assistant"}
          </h1>
          <p className="text-xs mt-0.5" style={{ color: "#475569" }}>
            {language === "ar"
              ? "مرحباً! أنا هنا لمساعدتك في كل ما يخص الكلية التطبيقية"
              : "Hello! I'm here to help you with everything about the Applied College"}
          </p>
        </div>

        {/* Chat area */}
        <div
          className="flex-1 overflow-hidden mx-3 mb-2 rounded-xl glass-card"
          style={{ minHeight: 0 }}
        >
          {/* Chat header */}
          <div
            className="flex items-center justify-between px-3 py-2 flex-shrink-0"
            style={{ borderBottom: "1px solid rgba(0,212,255,0.08)" }}
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs" style={{ color: "#64748b" }}>
                {language === "ar" ? "متصل" : "Online"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span className="text-xs" style={{ color: "#64748b" }}>
                {language === "ar"
                  ? "أسأل وسألة الذكاء الاصطناعي في الكلية التطبيقية بجامعة القصيم"
                  : "Ask the AI assistant of the Applied College at Qassim University"}
              </span>
            </div>
          </div>

          {/* Messages */}
          <div
            className="chat-scroll p-3 flex flex-col gap-2"
            style={{ height: "calc(100% - 40px)" }}
          >
            {/* Welcome info box */}
            {messages.length <= 1 && (
              <div
                className="rounded-lg p-3 text-xs mb-1"
                style={{
                  background: "rgba(0,212,255,0.04)",
                  border: "1px solid rgba(0,212,255,0.1)",
                  color: "#64748b",
                  direction: language === "ar" ? "rtl" : "ltr",
                }}
              >
                <p>
                  {language === "ar"
                    ? "💡 تحدث بأي لهجة عربية أو بالإنجليزية وسأفهمك وأرد عليك بنفس اللهجة"
                    : "💡 Speak in any Arabic dialect or English and I'll understand and respond in the same dialect"}
                </p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <ChatMessage key={idx} message={msg} language={language} />
            ))}

            {/* Thinking indicator */}
            {isThinking && (
              <div className="flex justify-end animate-fade-in">
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{
                    background: "rgba(4,16,32,0.8)",
                    border: "1px solid rgba(0,212,255,0.15)",
                  }}
                >
                  <div className="loading-dot" />
                  <div className="loading-dot" />
                  <div className="loading-dot" />
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Voice + Text input area */}
        <div
          className="mx-3 mb-2 p-3 rounded-xl flex flex-col gap-2 flex-shrink-0"
          style={{
            background: "rgba(4,16,32,0.7)",
            border: "1px solid rgba(0,212,255,0.12)",
            backdropFilter: "blur(10px)",
          }}
        >
          {/* Voice control */}
          <VoiceControl
            onTranscript={handleTranscript}
            onListeningChange={setIsListening}
            isDisabled={isThinking || isSpeaking}
            language={language}
          />

          {/* Text input */}
          <form onSubmit={handleTextSubmit} className="flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={language === "ar" ? "أو اكتب سؤالك هنا..." : "Or type your question here..."}
              className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
              style={{
                background: "rgba(2,11,24,0.6)",
                border: "1px solid rgba(0,212,255,0.1)",
                color: "#e2e8f0",
                direction: language === "ar" ? "rtl" : "ltr",
              }}
              disabled={isThinking}
            />
            <button
              type="submit"
              disabled={isThinking || !textInput.trim()}
              className="px-3 py-2 rounded-lg text-sm font-medium transition-all hover:scale-105 disabled:opacity-40"
              style={{
                background: "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(124,58,237,0.2))",
                border: "1px solid rgba(0,212,255,0.3)",
                color: "#00d4ff",
                flexShrink: 0,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {language === "ar"
                  ? <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  : <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                }
              </svg>
            </button>
          </form>
        </div>
      </main>

      {/* ── BOTTOM NAV ── */}
      <div className="relative z-10 flex-shrink-0">
        <BottomNav
          language={language}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
    </div>
  );
}
