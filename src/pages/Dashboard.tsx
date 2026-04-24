import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, History, LogOut, Database, Sun, Moon, Command } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDBMASStore } from '@/store/dbmas-store';
import { SchemaExplorer } from '@/components/SchemaExplorer';
import { ChatInterface } from '@/components/ChatInterface';
import { QueryPreview } from '@/components/QueryPreview';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const Dashboard = () => {
  const navigate = useNavigate();
  const { connection, sidebarOpen, queryPanelOpen, toggleSidebar, toggleQueryPanel, disconnect } = useDBMASStore();
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (!connection.isConnected) {
      navigate('/');
    }
  }, [connection.isConnected, navigate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault();
        toggleSidebar();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '.') {
        e.preventDefault();
        toggleQueryPanel();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleSidebar, toggleQueryPanel]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
  };

  const handleDisconnect = () => {
    disconnect();
    navigate('/');
  };

  if (!connection.isConnected) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex h-screen flex-col bg-background"
    >
      {/* Top Bar */}
      <header className="flex h-12 items-center justify-between border-b border-border px-3 bg-card/80 backdrop-blur-md shrink-0 z-10">
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 transition-transform duration-200 hover:scale-110" onClick={toggleSidebar}>
                {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom"><p className="text-xs">Toggle Sidebar <kbd className="ml-1 text-[10px] bg-muted px-1 rounded">⌘/</kbd></p></TooltipContent>
          </Tooltip>
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <Database className="h-4 w-4 text-primary" />
            </motion.div>
            <span className="text-sm font-semibold text-foreground">DBMAS</span>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse-glow" />
              <span className="text-xs text-muted-foreground font-mono">{connection.databaseName}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs gap-1.5 transition-all duration-200 hover:bg-primary/10 hover:text-primary"
                onClick={() => navigate('/history')}
              >
                <History className="h-3.5 w-3.5" />
                History
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom"><p className="text-xs">View query history</p></TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 transition-transform duration-200 hover:scale-110"
                onClick={toggleTheme}
              >
                <AnimatePresence mode="wait">
                  {isDark ? (
                    <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Sun className="h-4 w-4" />
                    </motion.div>
                  ) : (
                    <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Moon className="h-4 w-4" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom"><p className="text-xs">Toggle theme</p></TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 transition-transform duration-200 hover:scale-110" onClick={toggleQueryPanel}>
                {queryPanelOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom"><p className="text-xs">Toggle Query <kbd className="ml-1 text-[10px] bg-muted px-1 rounded">⌘.</kbd></p></TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive transition-colors duration-200" onClick={handleDisconnect}>
                <LogOut className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom"><p className="text-xs">Disconnect</p></TooltipContent>
          </Tooltip>
        </div>
      </header>

      {/* Three-Panel Layout */}
      <div className="flex flex-1 overflow-hidden">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="shrink-0 overflow-hidden border-r border-border"
            >
              <SchemaExplorer />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          layout
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 min-w-0"
        >
          <ChatInterface />
        </motion.div>

        <AnimatePresence>
          {queryPanelOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="shrink-0 overflow-hidden"
            >
              <QueryPreview />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Dashboard;
