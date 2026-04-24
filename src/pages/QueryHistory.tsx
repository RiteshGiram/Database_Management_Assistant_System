import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDBMASStore } from '@/store/dbmas-store';
import { motion } from 'framer-motion';

const QueryHistory = () => {
  const navigate = useNavigate();
  const { queryHistory, sendMessage, connection } = useDBMASStore();

  if (!connection.isConnected) {
    navigate('/');
    return null;
  }

  const handleRerun = (naturalLanguage: string) => {
    sendMessage(naturalLanguage);
    navigate('/dashboard');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-screen flex-col bg-background"
    >
      <header className="flex h-12 items-center gap-3 border-b border-border px-4 bg-card/80 backdrop-blur-md shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 transition-transform duration-200 hover:scale-110"
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-sm font-semibold text-foreground">Query History</h1>
        <Badge variant="secondary" className="text-[10px] font-mono">
          {queryHistory.length} queries
        </Badge>
      </header>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {queryHistory.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex h-full items-center justify-center"
          >
            <div className="text-center space-y-3">
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Clock className="h-10 w-10 mx-auto text-muted-foreground/30" />
              </motion.div>
              <p className="text-sm text-muted-foreground">No queries yet</p>
              <p className="text-xs text-muted-foreground/60">Your query history will appear here</p>
            </div>
          </motion.div>
        ) : (
          <div className="divide-y divide-border">
            {queryHistory.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                whileHover={{ backgroundColor: 'hsl(var(--muted) / 0.3)' }}
                className="flex items-start gap-3 p-4 transition-colors duration-200"
              >
                <div className="mt-0.5">
                  {item.status === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  ) : (
                    <XCircle className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-sm text-foreground">{item.naturalLanguage}</p>
                  <pre className="text-[11px] font-mono text-muted-foreground bg-code-bg rounded-lg px-2 py-1.5 overflow-x-auto whitespace-pre-wrap border border-border/30">
                    {item.generatedQuery}
                  </pre>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span>{item.timestamp.toLocaleString()}</span>
                    <span>{item.resultCount} result(s)</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1 shrink-0 transition-all duration-200 hover:bg-primary/10 hover:text-primary hover:scale-105"
                  onClick={() => handleRerun(item.naturalLanguage)}
                >
                  <Play className="h-3 w-3" />
                  Re-run
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default QueryHistory;
