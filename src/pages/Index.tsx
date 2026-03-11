import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TranslatorPanel } from "@/components/TranslatorPanel";
import { ConversationMode } from "@/components/ConversationMode";
import { ThemeToggle } from "@/components/ThemeToggle";

type TabMode = "text" | "voice" | "conversation" | "documents";

const tabs: { id: TabMode; label: string; enabled: boolean }[] = [
  { id: "text", label: "Text", enabled: true },
  { id: "voice", label: "Voice", enabled: true },
  { id: "conversation", label: "Conversation", enabled: true },
  { id: "documents", label: "Documents", enabled: false },
];

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabMode>("text");

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between px-6 py-4 border-b border-border"
      >
        <div className="flex items-center gap-3">
          <motion.div
            className="w-2 h-2 rounded-full bg-mint"
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          <h1 className="text-sm font-display font-semibold tracking-wide text-foreground">
            LinguaLive AI
          </h1>
        </div>

        <nav className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => tab.enabled && setActiveTab(tab.id)}
              disabled={!tab.enabled}
              className={`relative px-4 py-1.5 text-xs font-display font-medium rounded-md transition-colors ${
                activeTab === tab.id
                  ? "text-foreground"
                  : tab.enabled
                  ? "text-secondary-custom hover:text-foreground"
                  : "text-secondary-custom opacity-40 cursor-not-allowed"
              }`}
              title={!tab.enabled ? "Coming soon" : undefined}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-surface rounded-md"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </nav>

        <ThemeToggle />
      </motion.header>

      {/* Main content */}
      <main className="flex-1 min-h-0">
        <AnimatePresence mode="wait">
          {activeTab === "text" && (
            <motion.div
              key="text"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <TranslatorPanel />
            </motion.div>
          )}
          {activeTab === "voice" && (
            <motion.div
              key="voice"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <TranslatorPanel />
            </motion.div>
          )}
          {activeTab === "conversation" && (
            <motion.div
              key="conversation"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <ConversationMode />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Index;
