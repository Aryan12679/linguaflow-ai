import { useState, useRef, useCallback } from "react";
import { Search, ChevronDown } from "lucide-react";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";

interface LanguageSelectorProps {
  value: LanguageCode | "auto";
  onChange: (code: LanguageCode | "auto") => void;
  showAutoDetect?: boolean;
}

export function LanguageSelector({ value, onChange, showAutoDetect = false }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = value === "auto"
    ? { code: "auto" as const, name: "Auto Detect", native: "Auto" }
    : LANGUAGES.find((l) => l.code === value);

  const filtered = LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.native.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = useCallback((code: LanguageCode | "auto") => {
    onChange(code);
    setOpen(false);
    setSearch("");
  }, [onChange]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded bg-surface hover:bg-surface-hover transition-colors text-foreground text-sm font-display font-medium"
      >
        <span>{selected?.name ?? "Select"}</span>
        {selected && "native" in selected && selected.native !== selected.name && (
          <span className="text-secondary-custom text-xs">{selected.native}</span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-secondary-custom" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => { setOpen(false); setSearch(""); }} />
          <div className="absolute top-full mt-1 left-0 z-50 w-64 bg-card border border-border rounded shadow-2xl max-h-72 flex flex-col">
            <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
              <Search className="w-3.5 h-3.5 text-secondary-custom" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search languages..."
                className="bg-transparent text-sm text-foreground placeholder:text-tertiary outline-none flex-1 font-display"
              />
            </div>
            <div className="overflow-y-auto flex-1 py-1">
              {showAutoDetect && (
                <button
                  onClick={() => handleSelect("auto")}
                  className={`w-full text-left px-3 py-1.5 text-sm hover:bg-surface-hover transition-colors font-display ${
                    value === "auto" ? "text-mint" : "text-foreground"
                  }`}
                >
                  Auto Detect
                </button>
              )}
              {filtered.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full text-left px-3 py-1.5 text-sm hover:bg-surface-hover transition-colors font-display flex items-center justify-between ${
                    value === lang.code ? "text-mint" : "text-foreground"
                  }`}
                >
                  <span>{lang.name}</span>
                  <span className="text-tertiary text-xs">{lang.native}</span>
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="px-3 py-4 text-sm text-tertiary text-center">No languages found</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
