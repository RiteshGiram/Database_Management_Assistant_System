import { useState } from 'react';
import { Copy, AlertTriangle, Check, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDBMASStore } from '@/store/dbmas-store';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export function QueryPreview() {
  const { currentQuery } = useDBMASStore();
  const [copied, setCopied] = useState(false);

  const isDestructive = currentQuery
    ? /deleteMany|deleteOne|drop|remove|update|replaceOne/.test(currentQuery)
    : false;

  const handleCopy = () => {
    if (currentQuery) {
      navigator.clipboard.writeText(currentQuery);
      setCopied(true);
      toast.success('Query copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex h-full flex-col bg-panel border-l border-panel-border">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between border-b border-panel-border p-3"
      >
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-panel-foreground">Query Preview</span>
        </div>
        {currentQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 transition-all duration-200 hover:scale-110"
            onClick={handleCopy}
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <Check className="h-3.5 w-3.5 text-primary" />
                </motion.div>
              ) : (
                <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <Copy className="h-3.5 w-3.5" />
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        )}
      </motion.div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <AnimatePresence mode="wait">
          {currentQuery ? (
            <motion.div
              key={currentQuery}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
              {isDestructive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                  <Badge variant="destructive" className="gap-1.5 animate-border-glow">
                    <AlertTriangle className="h-3 w-3" />
                    Destructive Query
                  </Badge>
                </motion.div>
              )}
              <pre className="rounded-xl bg-code-bg p-3 text-xs font-mono text-code-foreground leading-relaxed overflow-x-auto whitespace-pre-wrap break-all border border-border/50 shadow-inner">
                {currentQuery}
              </pre>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex h-full items-center justify-center"
            >
              <div className="text-center space-y-3">
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Code2 className="h-8 w-8 mx-auto text-muted-foreground/30" />
                </motion.div>
                <p className="text-xs text-muted-foreground text-center">
                  Send a message to see the<br />generated MongoDB query here
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
