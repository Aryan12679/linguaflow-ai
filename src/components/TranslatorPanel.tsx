import { useState, useCallback, useRef, useEffect } from "react";
import { ArrowRightLeft, Copy, Check, Volume2, RotateCcw } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { VoiceInput } from "@/components/VoiceInput";
import type { LanguageCode } from "@/lib/languages";

// Mock translation for demo — in production this calls the AI backend
function mockTranslate(text: string, _from: string, _to: string): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simple mock: reverse words for demo effect
      if (!text.trim()) return resolve("");
      resolve(`[${_to.toUpperCase()}] ${text}`);
    }, 300 + Math.random() * 400);
  });
}

export function TranslatorPanel() {
  const [sourceLang, setSourceLang] = useState<LanguageCode | "auto">("auto");
  const [targetLang, setTargetLang] = useState<LanguageCode>("es");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [bloomActive, setBloomActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const outputRef = useRef<HTMLDivElement>(null);

  const translate = useCallback(
    async (text: string) => {
      if (!text.trim()) {
        setOutputText("");
        return;
      }
      setIsTranslating(true);
      try {
        const result = await mockTranslate(text, sourceLang, targetLang);
        setOutputText(result);
        // Trigger bloom
        setBloomActive(true);
        setTimeout(() => setBloomActive(false), 700);
      } catch {
        setOutputText("Translation error.");
      } finally {
        setIsTranslating(false);
      }
    },
    [sourceLang, targetLang]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      translate(inputText);
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputText, translate]);

  const handleSwap = () => {
    if (sourceLang === "auto") return;
    const tmpSource = sourceLang;
    const tmpTarget = targetLang;
    setSourceLang(tmpTarget);
    setTargetLang(tmpSource);
    setInputText(outputText);
    setOutputText("");
  };

  const handleCopy = async () => {
    if (!outputText) return;
    await navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSpeak = () => {
    if (!outputText) return;
    const utterance = new SpeechSynthesisUtterance(outputText);
    utterance.lang = targetLang;
    speechSynthesis.speak(utterance);
  };

  const charCount = inputText.length;

  return (
    <div className="flex flex-col h-full">
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <LanguageSelector value={sourceLang} onChange={setSourceLang} showAutoDetect />
        </div>

        <button
          onClick={handleSwap}
          disabled={sourceLang === "auto"}
          className="p-2 rounded bg-surface hover:bg-surface-hover transition-colors text-secondary-custom hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
          title="Swap languages"
        >
          <ArrowRightLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <LanguageSelector value={targetLang} onChange={(v) => setTargetLang(v as LanguageCode)} />
        </div>
      </div>

      {/* Translation panels */}
      <div className="flex flex-1 min-h-0">
        {/* Input pane */}
        <div className="flex-1 flex flex-col border-r border-border">
          <div className="flex-1 p-6">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text to translate..."
              className="w-full h-full bg-transparent text-foreground font-mono text-base leading-relaxed resize-none outline-none placeholder:text-tertiary"
              spellCheck={false}
            />
          </div>
          <div className="flex items-center justify-between px-6 py-3 border-t border-border">
            <div className="flex items-center gap-3">
              <VoiceInput
                onTranscript={(t) => setInputText(t)}
                lang={sourceLang === "auto" ? "en-US" : sourceLang}
              />
              <button
                onClick={() => { setInputText(""); setOutputText(""); }}
                className="p-2 rounded bg-surface hover:bg-surface-hover transition-colors text-secondary-custom hover:text-foreground"
                title="Clear"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-xs text-tertiary font-mono">{charCount} chars</span>
          </div>
        </div>

        {/* Output pane */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 p-6 overflow-y-auto" ref={outputRef}>
            {isTranslating ? (
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-mint animate-pulse" />
                <span className="text-sm text-secondary-custom font-display">Translating...</span>
              </div>
            ) : outputText ? (
              <p
                className={`font-mono text-base leading-relaxed transition-colors duration-600 ${
                  bloomActive ? "text-mint" : "text-foreground"
                }`}
              >
                {outputText}
              </p>
            ) : (
              <p className="text-tertiary font-mono text-base">Translation will appear here...</p>
            )}
          </div>
          <div className="flex items-center justify-between px-6 py-3 border-t border-border">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!outputText}
                className="p-2 rounded bg-surface hover:bg-surface-hover transition-colors text-secondary-custom hover:text-foreground disabled:opacity-30"
                title="Copy translation"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-mint" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleSpeak}
                disabled={!outputText}
                className="p-2 rounded bg-surface hover:bg-surface-hover transition-colors text-secondary-custom hover:text-foreground disabled:opacity-30"
                title="Listen"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
