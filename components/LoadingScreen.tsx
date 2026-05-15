"use client";

import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
  language: "ar" | "en";
}

export default function LoadingScreen({ onComplete, language }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 300);
          return 100;
        }
        return prev + 2;
      });
    }, 40);
    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center z-50"
      style={{ background: "#020b18" }}>
      <div className="stars-bg" />

      {/* Outer rings */}
      <div className="relative flex items-center justify-center" style={{ width: 180, height: 180 }}>
        {/* Ring 3 - outermost */}
        <div className="absolute inset-0 rounded-full border border-transparent animate-spin-slow"
          style={{
            borderTopColor: "rgba(0,212,255,0.2)",
            borderRightColor: "rgba(124,58,237,0.2)",
          }} />

        {/* Ring 2 */}
        <div className="absolute rounded-full border border-transparent animate-spin-reverse"
          style={{
            inset: 16,
            borderTopColor: "rgba(0,212,255,0.5)",
            borderLeftColor: "rgba(124,58,237,0.5)",
          }} />

        {/* Ring 1 - inner */}
        <div className="absolute rounded-full border-2 border-transparent animate-spin-slow"
          style={{
            inset: 32,
            borderTopColor: "#00d4ff",
            borderRightColor: "#7c3aed",
            animationDuration: "3s",
          }} />

        {/* Center avatar */}
        <div className="relative z-10 flex items-center justify-center rounded-full animate-pulse-ring"
          style={{
            width: 72,
            height: 72,
            background: "linear-gradient(135deg, #041020 0%, #0a1f3a 100%)",
            border: "2px solid rgba(0,212,255,0.4)",
            boxShadow: "0 0 20px rgba(0,212,255,0.3), inset 0 0 20px rgba(0,212,255,0.05)",
          }}>
          {/* AI face */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex gap-2">
              <div className="w-2.5 h-2.5 rounded-full animate-blink"
                style={{ background: "#00d4ff", boxShadow: "0 0 6px #00d4ff" }} />
              <div className="w-2.5 h-2.5 rounded-full animate-blink"
                style={{ background: "#00d4ff", boxShadow: "0 0 6px #00d4ff", animationDelay: "0.3s" }} />
            </div>
            <div className="text-xs font-bold" style={{ color: "#00d4ff", fontSize: 10 }}>AI</div>
          </div>
        </div>
      </div>

      {/* Loading text */}
      <div className="mt-8 text-center z-10">
        <p className="text-sm" style={{ color: "#00d4ff", direction: "rtl" }}>
          {language === "ar" ? "جارٍ تهيئة المساعد الذكي..." : "Initializing AI Assistant..."}
        </p>
        {/* Progress bar */}
        <div className="mt-3 w-48 h-0.5 rounded-full mx-auto"
          style={{ background: "rgba(0,212,255,0.1)" }}>
          <div className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #7c3aed, #00d4ff)",
              boxShadow: "0 0 8px rgba(0,212,255,0.5)",
            }} />
        </div>
      </div>
    </div>
  );
}
