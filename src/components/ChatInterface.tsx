import { useState, useRef, useEffect } from 'react';
import { Send, CheckCircle2, XCircle, AlertTriangle, Loader2, Sparkles, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useDBMASStore } from '@/store/dbmas-store';
import { ResultsTable } from '@/components/ResultsTable';
import { SafetyModal } from '@/components/SafetyModal';
import { motion, AnimatePresence } from 'framer-motion';

const quickSuggestions = [
  'Show me all users',
  'Find active orders',
  'Count products by category',
  'Show recent sessions',
  'List error logs',
];

export function ChatInterface() {
  const { messages, isProcessing, sendMessage, confirmDestructive, cancelDestructive, prefillChat, setPrefillChat } = useDBMASStore();
  const [input, setInput] = useState('');
  const [destructiveModal, setDestructiveModal] = useState<{ messageId: string; query: string; count: number } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  useEffect(() => {
    if (prefillChat) {
      setInput(prefillChat);
      setPrefillChat('');
      inputRef.current?.focus();
    }
  }, [prefillChat, setPrefillChat]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isProcessing) return;
    setInput('');
    sendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
        <AnimatePresence>
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full items-center justify-center"
            >
              <div className="text-center space-y-4">
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 glow-primary mx-auto">
                    <MessageSquare className="h-7 w-7 text-primary" />
                  </div>
                </motion.div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">DBMAS Chat</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mt-1">
                    Ask questions about your database in plain English.
                  </p>
                </div>
                
                {/* Quick suggestions */}
                <div className="flex flex-wrap justify-center gap-2 max-w-md mx-auto pt-2">
                  {quickSuggestions.map((s, i) => (
                    <motion.button
                      key={s}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.08 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.97 }}
                      className="px-3 py-1.5 text-xs rounded-full border border-border bg-card hover:bg-accent hover:border-primary/30 text-muted-foreground hover:text-foreground transition-all duration-200 cursor-pointer"
                      onClick={() => {
                        setInput(s);
                        inputRef.current?.focus();
                      }}
                    >
                      <Sparkles className="h-3 w-3 inline mr-1 text-primary" />
                      {s}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {messages.map((msg, index) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm transition-all duration-200 ${
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                  : 'bg-card border border-border shadow-sm hover:shadow-md'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {msg.role === 'assistant' && msg.status && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="mt-2"
                >
                  <StatusBadge status={msg.status} />
                </motion.div>
              )}

              {msg.schemaWarnings && msg.schemaWarnings.length > 0 && (
                <div className="mt-2 rounded-md border border-warning/30 bg-warning/10 px-2 py-1.5 text-[11px] text-muted-foreground">
                  {msg.schemaWarnings.join(' ')}
                </div>
              )}

              {msg.status === 'destructive-pending' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 flex gap-2"
                >
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-7 text-xs transition-transform hover:scale-105"
                    onClick={() =>
                      setDestructiveModal({
                        messageId: msg.id,
                        query: msg.query || '',
                        count: msg.affectedCount || 0,
                      })
                    }
                  >
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Confirm
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs"
                    onClick={() => cancelDestructive(msg.id)}
                  >
                    Cancel
                  </Button>
                </motion.div>
              )}

              {msg.results && msg.results.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  <ResultsTable data={msg.results} />
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}

        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="max-w-[85%] rounded-xl px-4 py-3 bg-card border border-border shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-primary animate-typing-dot" style={{ animationDelay: '0s' }} />
                  <span className="h-2 w-2 rounded-full bg-primary animate-typing-dot" style={{ animationDelay: '0.2s' }} />
                  <span className="h-2 w-2 rounded-full bg-primary animate-typing-dot" style={{ animationDelay: '0.4s' }} />
                </div>
                Processing query...
              </div>
              <Skeleton className="h-4 w-48 rounded-md" />
              <Skeleton className="h-4 w-36 rounded-md" />
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="border-t border-border p-3 bg-card/50 backdrop-blur-sm"
      >
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            placeholder="Ask about your database... (Enter to send)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            className="text-sm transition-all duration-200 focus:glow-primary rounded-xl"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isProcessing}
            size="icon"
            className="shrink-0 rounded-xl transition-all duration-200 hover:scale-105 hover:glow-primary"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </motion.div>

      {destructiveModal && (
        <SafetyModal
          open
          query={destructiveModal.query}
          affectedCount={destructiveModal.count}
          onConfirm={() => {
            confirmDestructive(destructiveModal.messageId);
            setDestructiveModal(null);
          }}
          onCancel={() => {
            cancelDestructive(destructiveModal.messageId);
            setDestructiveModal(null);
          }}
        />
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'executed':
      return (
        <Badge variant="secondary" className="gap-1 text-[10px] font-normal text-primary animate-scale-in">
          <CheckCircle2 className="h-3 w-3" /> Query executed
        </Badge>
      );
    case 'no-results':
      return (
        <Badge variant="secondary" className="gap-1 text-[10px] font-normal animate-scale-in">
          <XCircle className="h-3 w-3" /> No results
        </Badge>
      );
    case 'destructive-pending':
      return (
        <Badge variant="destructive" className="gap-1 text-[10px] font-normal animate-border-glow">
          <AlertTriangle className="h-3 w-3" /> Awaiting confirmation
        </Badge>
      );
    default:
      return null;
  }
}
