import { useState, useEffect, useRef, useCallback } from "react";
import { Mic, MicOff } from "lucide-react";
import { motion } from "framer-motion";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  lang?: string;
}

export function VoiceInput({ onTranscript, lang = "en-US" }: VoiceInputProps) {
  const [listening, setListening] = useState(false);
  const [bars] = useState(() => Array.from({ length: 24 }, () => Math.random()));
  const recognitionRef = useRef<any>(null);

  const toggle = useCallback(() => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      onTranscript(transcript);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  }, [listening, lang, onTranscript]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  return (
    <div className="flex items-center gap-3">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggle}
        className={`p-2 rounded-lg transition-all duration-200 ${
          listening
            ? "bg-primary/10 text-mint ring-1 ring-primary/30 animate-glow"
            : "bg-surface hover:bg-surface-hover text-secondary-custom hover:text-foreground"
        }`}
        title={listening ? "Stop listening" : "Start voice input"}
      >
        {listening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
      </motion.button>

      {listening && (
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: "auto" }}
          exit={{ opacity: 0, width: 0 }}
          className="flex items-center gap-[2px] h-5"
        >
          {bars.map((delay, i) => (
            <div
              key={i}
              className="w-[2px] bg-mint rounded-full"
              style={{
                height: "100%",
                animation: `waveform-pulse 0.8s ease-in-out infinite`,
                animationDelay: `${delay * 0.6}s`,
              }}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}
