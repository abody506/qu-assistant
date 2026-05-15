"use client";

interface AIAvatarProps {
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
}

export default function AIAvatar({ isListening, isSpeaking, isThinking }: AIAvatarProps) {
  const isActive = isListening || isSpeaking || isThinking;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Outer glow rings */}
      <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
        {/* Outermost ring - always visible, slow spin */}
        <div
          className="absolute inset-0 rounded-full border border-transparent animate-spin-slow"
          style={{
            borderTopColor: isActive ? "rgba(0,212,255,0.6)" : "rgba(0,212,255,0.15)",
            borderRightColor: isActive ? "rgba(124,58,237,0.6)" : "rgba(124,58,237,0.15)",
            transition: "border-color 0.5s",
          }}
        />

        {/* Middle ring */}
        <div
          className="absolute rounded-full border border-transparent animate-spin-reverse"
          style={{
            inset: 14,
            borderTopColor: isActive ? "rgba(0,212,255,0.8)" : "rgba(0,212,255,0.2)",
            borderLeftColor: isActive ? "rgba(124,58,237,0.8)" : "rgba(124,58,237,0.2)",
            transition: "border-color 0.5s",
          }}
        />

        {/* Inner ring */}
        <div
          className="absolute rounded-full border-2 border-transparent animate-spin-slow"
          style={{
            inset: 28,
            borderTopColor: isActive ? "#00d4ff" : "rgba(0,212,255,0.3)",
            borderRightColor: isActive ? "#7c3aed" : "rgba(124,58,237,0.3)",
            animationDuration: "3s",
            transition: "border-color 0.5s",
          }}
        />

        {/* Center avatar */}
        <div
          className={`relative z-10 flex items-center justify-center rounded-full ${isActive ? "animate-glow-pulse" : ""}`}
          style={{
            width: 68,
            height: 68,
            background: "linear-gradient(135deg, #041020 0%, #0a1f3a 100%)",
            border: `2px solid ${isActive ? "rgba(0,212,255,0.7)" : "rgba(0,212,255,0.3)"}`,
            boxShadow: isActive
              ? "0 0 25px rgba(0,212,255,0.5), inset 0 0 20px rgba(0,212,255,0.1)"
              : "0 0 10px rgba(0,212,255,0.2), inset 0 0 10px rgba(0,212,255,0.03)",
            transition: "all 0.5s",
          }}
        >
          {/* AI Eyes */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex gap-2.5">
              <div
                className={`rounded-full ${isListening || isSpeaking ? "animate-blink" : ""}`}
                style={{
                  width: 10,
                  height: 10,
                  background: isActive ? "#00d4ff" : "rgba(0,212,255,0.5)",
                  boxShadow: isActive ? "0 0 8px #00d4ff" : "none",
                  transition: "all 0.3s",
                }}
              />
              <div
                className={`rounded-full ${isListening || isSpeaking ? "animate-blink" : ""}`}
                style={{
                  width: 10,
                  height: 10,
                  background: isActive ? "#00d4ff" : "rgba(0,212,255,0.5)",
                  boxShadow: isActive ? "0 0 8px #00d4ff" : "none",
                  transition: "all 0.3s",
                  animationDelay: "0.3s",
                }}
              />
            </div>
            <div
              className="text-xs font-bold"
              style={{
                color: isActive ? "#00d4ff" : "rgba(0,212,255,0.5)",
                fontSize: 9,
                letterSpacing: 1,
                textShadow: isActive ? "0 0 6px #00d4ff" : "none",
                transition: "all 0.3s",
              }}
            >
              AI
            </div>
          </div>
        </div>

        {/* Speaking wave rings */}
        {isSpeaking && (
          <>
            <div
              className="absolute rounded-full border border-cyan-400 opacity-60"
              style={{
                inset: -8,
                animation: "pulse-ring 1s ease-out infinite",
              }}
            />
            <div
              className="absolute rounded-full border border-purple-500 opacity-40"
              style={{
                inset: -18,
                animation: "pulse-ring 1s ease-out infinite 0.3s",
              }}
            />
          </>
        )}
      </div>

      {/* Status indicator */}
      <div className="flex items-center gap-2 h-6">
        {isListening && (
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs" style={{ color: "#94a3b8" }}>
              يستمع...
            </span>
          </div>
        )}
        {isSpeaking && (
          <div className="flex items-center gap-1 h-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
        )}
        {isThinking && (
          <div className="flex items-center gap-1.5">
            <div className="loading-dot" />
            <div className="loading-dot" />
            <div className="loading-dot" />
          </div>
        )}
      </div>
    </div>
  );
}
