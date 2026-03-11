import { TranslatorPanel } from "@/components/TranslatorPanel";

const Index = () => {
  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-mint" />
          <h1 className="text-sm font-display font-semibold tracking-wide text-foreground">
            LinguaLive AI
          </h1>
        </div>
        <nav className="flex items-center gap-6">
          <button className="text-xs font-display font-medium text-foreground transition-colors">
            Text
          </button>
          <button className="text-xs font-display font-medium text-secondary-custom hover:text-foreground transition-colors cursor-not-allowed opacity-50" title="Coming soon">
            Voice
          </button>
          <button className="text-xs font-display font-medium text-secondary-custom hover:text-foreground transition-colors cursor-not-allowed opacity-50" title="Coming soon">
            Conversation
          </button>
          <button className="text-xs font-display font-medium text-secondary-custom hover:text-foreground transition-colors cursor-not-allowed opacity-50" title="Coming soon">
            Documents
          </button>
        </nav>
      </header>

      {/* Main translator */}
      <main className="flex-1 min-h-0">
        <TranslatorPanel />
      </main>
    </div>
  );
};

export default Index;
