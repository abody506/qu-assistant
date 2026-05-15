"use client";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

interface ChatMessageProps {
  message: Message;
  language: "ar" | "en";
}

export default function ChatMessage({ message, language }: ChatMessageProps) {
  const isUser = message.role === "user";
  const isRTL = language === "ar";

  return (
    <div
      className={`flex animate-fade-in ${isUser ? (isRTL ? "justify-start" : "justify-end") : (isRTL ? "justify-end" : "justify-start")}`}
    >
      <div
        className="max-w-xs lg:max-w-sm xl:max-w-md rounded-xl px-3 py-2 text-sm"
        style={{
          background: isUser
            ? "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(0,212,255,0.15))"
            : "rgba(4,16,32,0.8)",
          border: isUser
            ? "1px solid rgba(124,58,237,0.4)"
            : "1px solid rgba(0,212,255,0.15)",
          color: "#e2e8f0",
          direction: isRTL ? "rtl" : "ltr",
          textAlign: isRTL ? "right" : "left",
          lineHeight: 1.6,
        }}
      >
        {!isUser && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
              style={{
                background: "rgba(0,212,255,0.15)",
                border: "1px solid rgba(0,212,255,0.3)",
                color: "#00d4ff",
                fontSize: 7,
                fontWeight: "bold",
              }}
            >
              AI
            </div>
            <span className="text-xs" style={{ color: "#00d4ff", fontSize: 10 }}>
              {language === "ar" ? "مساعد الطالب" : "Student Assistant"}
            </span>
          </div>
        )}
        <p style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
          {message.content}
        </p>
        {message.timestamp && (
          <div
            className="mt-1 text-right"
            style={{ color: "#475569", fontSize: 9 }}
          >
            {message.timestamp.toLocaleTimeString(language === "ar" ? "ar-SA" : "en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}
      </div>
    </div>
  );
}
