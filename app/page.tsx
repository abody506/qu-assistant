"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import AIAvatar from "@/components/AIAvatar";
import VoiceControl from "@/components/VoiceControl";
import BottomNav from "@/components/BottomNav";

interface Message {
  role: "user" | "assistant";
  content: string;
}

function detectDialect(text: string): string {
  const saudiMarkers = ["وش","ايش","كيفك","شلونك","وين","ليش","زين","عاد","بعدين","يبغى","ابغى","هلا","والله"];
  const egyptianMarkers = ["ازيك","عامل","إيه","فين","ليه","مش","كده","بقى","طب","يلا","خلاص","ده","دي"];
  const gulfMarkers = ["شخبارك","وايد","شوي","الحين","ماكو","اكو","يبي"];
  const lower = text.toLowerCase();
  let saudi = 0, egyptian = 0, gulf = 0;
  saudiMarkers.forEach(m => { if (lower.includes(m)) saudi++; });
  egyptianMarkers.forEach(m => { if (lower.includes(m)) egyptian++; });
  gulfMarkers.forEach(m => { if (lower.includes(m)) gulf++; });
  if (egyptian > saudi && egyptian > gulf) return "ar-EG";
  if (gulf > saudi) return "ar-KW";
  return "ar-SA";
}

function speakText(text: string, lang: string, onStart?: () => void, onEnd?: () => void) {
  if (typeof window === "undefined") return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find(v => v.lang.startsWith(lang.split("-")[0]) && (lang === "ar-SA" ? v.lang.includes("SA") : true))
    || voices.find(v => v.lang.startsWith(lang.split("-")[0]));
  if (match) utterance.voice = match;
  if (onStart) utterance.onstart = onStart;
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
  const [lastResponse, setLastResponse] = useState("");
  const messagesRef = useRef<Message[]>([]);

  useEffect(() => { messagesRef.current = messages; }, [messages]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
  }, []);

  // تحية ترحيبية بعد التحميل
  useEffect(() => {
    if (!isLoading) {
      const greeting = language === "ar"
        ? "أهلاً وسهلاً! أنا مساعدك الذكي في الكلية التطبيقية بجامعة القصيم. تفضل بسؤالك."
        : "Welcome! I'm your AI assistant at the Applied College, Qassim University. How can I help you?";
      setLastResponse(greeting);
      setTimeout(() => {
        speakText(greeting, language === "ar" ? "ar-SA" : "en-US",
          () => setIsSpeaking(true),
          () => setIsSpeaking(false)
        );
      }, 600);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  const sendMessage = useCallback(async (userText: string) => {
    if (!userText.trim() || isThinking) return;
    const userMsg: Message = { role: "user", content: userText.trim() };
    const updated = [...messagesRef.current, userMsg];
    setMessages(updated);
    setIsThinking(true);
    window.speechSynthesis.cancel();
    setIsSpeaking(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.slice(-10).map(m => ({ role: m.role, content: m.content })),
          language,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const assistantMsg: Message = { role: "assistant", content: data.message };
      setMessages(prev => [...prev, assistantMsg]);
      setLastResponse(data.message);
      setIsThinking(false);

      const dialect = language === "en" ? "en-US" : detectDialect(userText);
      speakText(data.message, dialect,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    } catch {
      const errMsg = language === "ar"
        ? "عذراً، تعذّر الاتصال بالذكاء الاصطناعي. تأكد من إعداد مفتاح API في Vercel."
        : "Sorry, could not connect to AI. Please check the API key in Vercel settings.";
      setMessages(prev => [...prev, { role: "assistant", content: errMsg }]);
      setLastResponse(errMsg);
      setIsThinking(false);
    }
  }, [isThinking, language]);

  const toggleLanguage = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setLanguage(l => l === "ar" ? "en" : "ar");
  };

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} language={language} />;
  }

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: "#020b18" }}>
      <div className="stars-bg" />

      {/* ── HEADER ── */}
      <header className="relative z-10 flex items-center justify-between px-4 flex-shrink-0"
        style={{
          height: 48,
          background: "rgba(2,11,24,0.85)",
          borderBottom: "1px solid rgba(0,212,255,0.08)",
          backdropFilter: "blur(12px)",
        }}>

        {/* زر اللغة - يسار */}
        <button onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105"
          style={{
            background: "rgba(0,212,255,0.07)",
            border: "1px solid rgba(0,212,255,0.2)",
            color: "#00d4ff",
          }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          {language === "ar" ? "English" : "عربي"}
        </button>

        {/* اسم الجامعة - يمين */}
        <div className="flex items-center gap-2" style={{ direction: "rtl" }}>
          <div className="text-right">
            <div className="font-bold" style={{ color: "#00d4ff", fontSize: 13, textShadow: "0 0 8px rgba(0,212,255,0.4)", lineHeight: 1.3 }}>
              {language === "ar" ? "الكلية التطبيقية" : "Applied College"}
            </div>
            <div style={{ color: "#475569", fontSize: 10 }}>
              {language === "ar" ? "جامعة القصيم" : "Qassim University"}
            </div>
          </div>
          <div className="flex items-center justify-center rounded-full flex-shrink-0"
            style={{
              width: 32, height: 32,
              background: "linear-gradient(135deg, rgba(0,212,255,0.12), rgba(124,58,237,0.12))",
              border: "1.5px solid rgba(0,212,255,0.3)",
              boxShadow: "0 0 8px rgba(0,212,255,0.15)",
            }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="1.5">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
        </div>
      </header>

      {/* ── MAIN - وسط الشاشة ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center gap-4 px-4">

        {/* الأفاتار */}
        <AIAvatar isListening={isListening} isSpeaking={isSpeaking} isThinking={isThinking} />

        {/* عنوان المساعد */}
        <div className="text-center">
          <h1 className="font-bold" style={{ color: "#00d4ff", fontSize: 22, textShadow: "0 0 14px rgba(0,212,255,0.5)" }}>
            {language === "ar" ? "مساعد الطالب" : "Student Assistant"}
          </h1>
          <p style={{ color: "#475569", fontSize: 12, marginTop: 4 }}>
            {language === "ar"
              ? "مرحباً! أنا هنا لمساعدتك في كل ما يخص الكلية التطبيقية"
              : "Hello! I'm here to help you with everything about the Applied College"}
          </p>
        </div>

        {/* بطاقة الرسالة / الحوار */}
        <div className="w-full max-w-lg rounded-xl p-4 relative"
          style={{
            background: "rgba(4,16,32,0.75)",
            border: "1px solid rgba(0,212,255,0.12)",
            backdropFilter: "blur(10px)",
          }}>

          {/* أيقونة طباعة يمين */}
          <button className="absolute top-3 left-3 opacity-40 hover:opacity-80 transition-opacity"
            style={{ color: "#00d4ff" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
          </button>

          {/* نص الرسالة */}
          <div style={{ direction: language === "ar" ? "rtl" : "ltr", minHeight: 60 }}>
            {isThinking ? (
              <div className="flex items-center gap-2 justify-center py-3">
                <div className="loading-dot" />
                <div className="loading-dot" />
                <div className="loading-dot" />
              </div>
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1" }}>
                {lastResponse || (language === "ar"
                  ? "أنا وسيلة المساعدة الفعلي في الكلية التطبيقية بجامعة القصيم. تحدث معي بالصوت، وسأساعدك في جميع استفساراتك عن التخصصات والقبول والخدمات الجامعية."
                  : "I am the AI assistant of the Applied College at Qassim University. Speak to me and I'll help you with all your inquiries."
                )}
              </p>
            )}
          </div>

          {/* سطر الحالة السفلي */}
          <div className="flex items-center justify-between mt-3 pt-2"
            style={{ borderTop: "1px solid rgba(0,212,255,0.07)" }}>
            <div className="flex items-center gap-1.5">
              {isSpeaking ? (
                <div className="flex items-center gap-1">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" strokeLinecap="round" />
                    <line x1="12" y1="19" x2="12" y2="23" strokeLinecap="round" />
                    <line x1="8" y1="23" x2="16" y2="23" strokeLinecap="round" />
                  </svg>
                  <span style={{ color: "#475569", fontSize: 11 }}>
                    {language === "ar" ? "المايكروفون جاهز... تفضل بسؤالك 🎤" : "Microphone ready... Ask your question 🎤"}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1" style={{ color: "#334155", fontSize: 10 }}>
              <span>- - - - - - - - - - - -</span>
              <span>✦✦</span>
            </div>
          </div>
        </div>

        {/* ── منطقة التحكم بالصوت ── */}
        <div className="w-full max-w-lg">
          <VoiceControl
            onTranscript={sendMessage}
            onListeningChange={setIsListening}
            isDisabled={isThinking || isSpeaking}
            language={language}
          />
        </div>

      </main>

      {/* ── BOTTOM NAV ── */}
      <div className="relative z-10 flex-shrink-0">
        <BottomNav language={language} activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
}
