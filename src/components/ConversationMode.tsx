import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageSelector";
import type { LanguageCode } from "@/lib/languages";

interface Message {
  id: string;
  speaker: "A" | "B";
  original: string;
  translated: string;
  timestamp: Date;
}

function mockTranslateConvo(text: string, _from: string, _to: string): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!text.trim()) return resolve("");
      resolve(`[${_to.toUpperCase()}] ${text}`);
    }, 200 + Math.random() * 300);
  });
}

export function ConversationMode() {
  const [langA, setLangA] = useState<LanguageCode>("en");
  const [langB, setLangB] = useState<LanguageCode>("es");
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeRecording, setActiveRecording] = useState<"A" | "B" | null>(null);
  const [inputA, setInputA] = useState("");
  const [inputB, setInputB] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSend = async (speaker: "A" | "B", text: string) => {
    if (!text.trim()) return;
    const fromLang = speaker === "A" ? langA : langB;
    const toLang = speaker === "A" ? langB : langA;
    const translated = await mockTranslateConvo(text, fromLang, toLang);

    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        speaker,
        original: text,
        translated,
        timestamp: new Date(),
      },
    ]);
    if (speaker === "A") setInputA("");
    else setInputB("");
  };

  const toggleRecording = (speaker: "A" | "B") => {
    if (activeRecording === speaker) {
      recognitionRef.current?.stop();
      setActiveRecording(null);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported");
      return;
    }

    if (activeRecording) recognitionRef.current?.stop();

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = speaker === "A" ? langA : langB;

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (speaker === "A") setInputA(transcript);
      else setInputB(transcript);
    };

    recognition.onend = () => {
      setActiveRecording(null);
      const text = speaker === "A" ? inputA : inputB;
      if (text.trim()) handleSend(speaker, text);
    };

    recognition.onerror = () => setActiveRecording(null);

    recognition.start();
    recognitionRef.current = recognition;
    setActiveRecording(speaker);
  };

  const handleSpeak = (text: string, lang: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Language headers */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-xs font-display font-medium text-secondary-custom">Speaker A</span>
          <LanguageSelector value={langA} onChange={(v) => setLangA(v as LanguageCode)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-display font-medium text-secondary-custom">Speaker B</span>
          <div className="w-2 h-2 rounded-full bg-mint" />
          <LanguageSelector value={langB} onChange={(v) => setLangB(v as LanguageCode)} />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center h-full"
          >
            <p className="text-tertiary font-display text-sm text-center">
              Start a conversation by speaking or typing below.<br />
              Each speaker's message will be translated instantly.
            </p>
          </motion.div>
        )}
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className={`flex ${msg.speaker === "B" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-3 space-y-1 ${
                  msg.speaker === "A"
                    ? "bg-surface rounded-bl-sm"
                    : "bg-primary/10 rounded-br-sm"
                }`}
              >
                <p className="text-sm font-mono text-foreground">{msg.original}</p>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-mint font-mono">{msg.translated}</p>
                  <button
                    onClick={() =>
                      handleSpeak(
                        msg.translated,
                        msg.speaker === "A" ? langB : langA
                      )
                    }
                    className="p-1 rounded hover:bg-surface-hover transition-colors text-secondary-custom hover:text-foreground"
                  >
                    <Volume2 className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-[10px] text-tertiary">
                  {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input area */}
      <div className="border-t border-border px-4 py-3">
        <div className="grid grid-cols-2 gap-3">
          {/* Speaker A input */}
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleRecording("A")}
              className={`p-2.5 rounded-full transition-all ${
                activeRecording === "A"
                  ? "bg-blue-500/20 text-blue-400 animate-glow"
                  : "bg-surface hover:bg-surface-hover text-secondary-custom hover:text-foreground"
              }`}
            >
              {activeRecording === "A" ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </motion.button>
            <input
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend("A", inputA)}
              placeholder="Speaker A..."
              className="flex-1 bg-surface rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-tertiary outline-none focus:ring-1 focus:ring-ring font-mono"
            />
          </div>

          {/* Speaker B input */}
          <div className="flex items-center gap-2">
            <input
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend("B", inputB)}
              placeholder="Speaker B..."
              className="flex-1 bg-surface rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-tertiary outline-none focus:ring-1 focus:ring-ring font-mono"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleRecording("B")}
              className={`p-2.5 rounded-full transition-all ${
                activeRecording === "B"
                  ? "bg-primary/20 text-mint animate-glow"
                  : "bg-surface hover:bg-surface-hover text-secondary-custom hover:text-foreground"
              }`}
            >
              {activeRecording === "B" ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
