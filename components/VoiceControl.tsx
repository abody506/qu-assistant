"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface VoiceControlProps {
  onTranscript: (text: string) => void;
  onListeningChange: (listening: boolean) => void;
  isDisabled: boolean;
  language: "ar" | "en";
}

export default function VoiceControl({
  onTranscript,
  onListeningChange,
  isDisabled,
  language,
}: VoiceControlProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [supported, setSupported] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListeningRef.current) return;

    try {
      recognitionRef.current.lang = language === "en" ? "en-US" : "ar-SA";
      recognitionRef.current.start();
    } catch {
      // Already started
    }
  }, [language]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isListeningRef.current) return;
    recognitionRef.current.stop();
  }, []);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SpeechRecognitionAPI = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = language === "en" ? "en-US" : "ar-SA";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListeningRef.current = true;
      setIsListening(true);
      onListeningChange(true);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      setTranscript(finalTranscript || interimTranscript);

      if (finalTranscript) {
        onTranscript(finalTranscript.trim());
        setTranscript("");
      }
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      setIsListening(false);
      onListeningChange(false);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      isListeningRef.current = false;
      setIsListening(false);
      onListeningChange(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [language, onListeningChange, onTranscript]);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!supported) {
    return (
      <div className="text-xs text-center" style={{ color: "#ef4444" }}>
        {language === "ar"
          ? "المتصفح لا يدعم التعرف على الصوت"
          : "Browser doesn't support speech recognition"}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 w-full">
      {/* Stop/Reset button */}
      <button
        onClick={() => {
          stopListening();
          setTranscript("");
        }}
        className="flex items-center justify-center rounded-full transition-all duration-200 hover:scale-105"
        style={{
          width: 36,
          height: 36,
          background: "rgba(239,68,68,0.15)",
          border: "1px solid rgba(239,68,68,0.4)",
          color: "#ef4444",
          flexShrink: 0,
        }}
        title={language === "ar" ? "إيقاف" : "Stop"}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <rect x="4" y="4" width="16" height="16" rx="2" />
        </svg>
      </button>

      {/* Main mic button */}
      <button
        onClick={toggleListening}
        disabled={isDisabled}
        className={`flex items-center justify-center rounded-full transition-all duration-200 hover:scale-105 ${isListening ? "animate-mic-active" : ""}`}
        style={{
          width: 44,
          height: 44,
          background: isListening
            ? "linear-gradient(135deg, #ef4444, #dc2626)"
            : "linear-gradient(135deg, #ef4444, #b91c1c)",
          border: isListening ? "2px solid rgba(239,68,68,0.8)" : "2px solid rgba(239,68,68,0.4)",
          color: "white",
          flexShrink: 0,
          opacity: isDisabled ? 0.5 : 1,
          cursor: isDisabled ? "not-allowed" : "pointer",
        }}
        title={language === "ar" ? (isListening ? "إيقاف الاستماع" : "ابدأ التحدث") : (isListening ? "Stop listening" : "Start speaking")}
      >
        {isListening ? (
          // Mic active - animated
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
            <line x1="12" y1="19" x2="12" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="23" x2="16" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
            <line x1="12" y1="19" x2="12" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="23" x2="16" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {/* Transcript / status area */}
      <div
        className="flex-1 flex items-center px-3 rounded-lg"
        style={{
          height: 40,
          background: "rgba(4,16,32,0.6)",
          border: `1px solid ${isListening ? "rgba(239,68,68,0.4)" : "rgba(0,212,255,0.1)"}`,
          transition: "border-color 0.3s",
          minWidth: 0,
        }}
      >
        {isListening ? (
          <div className="flex items-center gap-2 w-full">
            <div className="flex items-center gap-0.5 flex-shrink-0">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="wave-bar"
                  style={{ animationDelay: `${i * 0.1}s`, height: 4 }}
                />
              ))}
            </div>
            <span
              className="text-xs truncate"
              style={{ color: transcript ? "#e2e8f0" : "#94a3b8", direction: "rtl" }}
            >
              {transcript || (language === "ar" ? "أستمع إليك..." : "Listening...")}
            </span>
          </div>
        ) : (
          <span className="text-xs" style={{ color: "#475569", direction: "rtl" }}>
            {language === "ar" ? "اضغط على المايك للتحدث" : "Press mic to speak"}
          </span>
        )}
      </div>

      {/* Language indicator */}
      <div
        className="flex items-center justify-center rounded text-xs font-bold flex-shrink-0"
        style={{
          width: 32,
          height: 32,
          background: "rgba(0,212,255,0.08)",
          border: "1px solid rgba(0,212,255,0.2)",
          color: "#00d4ff",
        }}
      >
        {language === "ar" ? "ع" : "EN"}
      </div>
    </div>
  );
}
