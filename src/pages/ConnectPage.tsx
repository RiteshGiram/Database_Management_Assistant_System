import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Database, Loader2, Zap, Shield, Terminal, Sparkles, Activity, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useDBMASStore } from '@/store/dbmas-store';
import { motion } from 'framer-motion';

const ConnectPage = () => {
  const navigate = useNavigate();
  const { connection, setConnectionString, setDatabaseName, connect } = useDBMASStore();
  const [error, setError] = useState('');

  const handleConnect = async () => {
    if (!connection.connectionString || !connection.databaseName) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    try {
      await connect();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to MongoDB');
    }
  };

  const features = [
    { icon: Terminal, label: 'Natural Language', desc: 'Query with plain English', delay: 0.6 },
    { icon: Shield, label: 'Safe Operations', desc: 'Confirms destructive ops', delay: 0.7 },
    { icon: Zap, label: 'Instant Results', desc: 'Fast query execution', delay: 0.8 },
  ];

  const stats = [
    { label: 'Queries Processed', value: '10M+', icon: Activity },
    { label: 'Databases Connected', value: '5K+', icon: Globe },
    { label: 'Time Saved', value: '80%', icon: Sparkles },
  ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4 overflow-hidden">
      {/* Animated grid background */}
      <div className="absolute inset-0 grid-pattern opacity-50" />
      
      {/* Floating gradient orbs */}
      <motion.div
        className="absolute top-1/4 -left-32 w-64 h-64 rounded-full bg-primary/10 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-1/4 -right-32 w-80 h-80 rounded-full bg-primary/5 blur-3xl"
        animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 w-full max-w-md space-y-8">
        {/* Logo with entrance animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-3"
        >
          <motion.div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 glow-primary"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Database className="h-8 w-8 text-primary" />
          </motion.div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">DBMAS</h1>
          <p className="text-sm text-muted-foreground">Database Management Assistant</p>
        </motion.div>

        {/* Connect Form with glass effect */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <Card className="glass border-border/50 hover-lift">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Connect to MongoDB</CardTitle>
              <CardDescription>Enter your connection details to get started</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-2"
              >
                <Label htmlFor="conn-string" className="text-xs font-medium">
                  Connection String
                </Label>
                <Input
                  id="conn-string"
                  type="password"
                  placeholder="mongodb+srv://user:pass@cluster.mongodb.net"
                  value={connection.connectionString}
                  onChange={(e) => setConnectionString(e.target.value)}
                  className="font-mono text-xs transition-all duration-200 focus:glow-primary"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="space-y-2"
              >
                <Label htmlFor="db-name" className="text-xs font-medium">
                  Database Name
                </Label>
                <Input
                  id="db-name"
                  placeholder="my_database"
                  value={connection.databaseName}
                  onChange={(e) => setDatabaseName(e.target.value)}
                  className="font-mono text-xs transition-all duration-200 focus:glow-primary"
                />
              </motion.div>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="text-xs text-destructive"
                >
                  {error}
                </motion.p>
              )}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Button
                  className="w-full group relative overflow-hidden transition-all duration-300 hover:glow-primary-lg"
                  onClick={handleConnect}
                  disabled={connection.isConnecting}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {connection.isConnecting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        Connect
                        <Sparkles className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </>
                    )}
                  </span>
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Features with staggered animation */}
        <div className="grid grid-cols-3 gap-3">
          {features.map(({ icon: Icon, label, desc, delay }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay }}
              whileHover={{ scale: 1.05, y: -2 }}
              className="text-center space-y-1.5 p-3 rounded-lg glass border border-border/50 cursor-default"
            >
              <Icon className="h-4 w-4 mx-auto text-primary" />
              <p className="text-[11px] font-medium text-foreground">{label}</p>
              <p className="text-[10px] text-muted-foreground">{desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Live stats ticker — extra feature */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex items-center justify-center gap-6 pt-2"
        >
          {stats.map(({ label, value, icon: Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 + i * 0.15 }}
              className="flex items-center gap-1.5 text-muted-foreground"
            >
              <Icon className="h-3 w-3" />
              <span className="text-[11px] font-semibold text-foreground">{value}</span>
              <span className="text-[10px] hidden sm:inline">{label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default ConnectPage;
