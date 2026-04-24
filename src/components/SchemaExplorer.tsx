import { useState } from 'react';
import { Search, ChevronRight, Database, Hash, Type, Calendar, ToggleLeft, Key, List, Box } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { useDBMASStore } from '@/store/dbmas-store';
import type { CollectionField } from '@/types/dbmas';
import { motion } from 'framer-motion';

const typeIcons: Record<string, React.ReactNode> = {
  string: <Type className="h-3.5 w-3.5 text-primary" />,
  number: <Hash className="h-3.5 w-3.5 text-warning" />,
  date: <Calendar className="h-3.5 w-3.5 text-blue-400" />,
  boolean: <ToggleLeft className="h-3.5 w-3.5 text-purple-400" />,
  objectId: <Key className="h-3.5 w-3.5 text-muted-foreground" />,
  array: <List className="h-3.5 w-3.5 text-orange-400" />,
  object: <Box className="h-3.5 w-3.5 text-pink-400" />,
};

export function SchemaExplorer() {
  const { collections, setPrefillChat } = useDBMASStore();
  const [search, setSearch] = useState('');

  const filtered = collections.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCollectionClick = (name: string) => {
    setPrefillChat(`Show me all documents in ${name}`);
  };

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="border-b border-sidebar-border p-3">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 mb-3"
        >
          <Database className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-sidebar-accent-foreground">Schema Explorer</span>
          <Badge variant="secondary" className="ml-auto text-[9px] font-mono h-4 px-1.5">
            {collections.length}
          </Badge>
        </motion.div>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Filter collections..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs bg-sidebar-accent border-sidebar-border transition-all duration-200 focus:glow-primary rounded-lg"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
        <Accordion type="multiple" className="space-y-0.5">
          {filtered.map((collection, i) => (
            <motion.div
              key={collection.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <AccordionItem
                value={collection.name}
                className="border-none"
              >
                <AccordionTrigger
                  className="hover:bg-sidebar-accent rounded-lg px-2 py-1.5 text-xs font-medium hover:no-underline [&[data-state=open]>div>svg:first-child]:rotate-90 transition-all duration-200"
                  onClick={() => handleCollectionClick(collection.name)}
                >
                  <div className="flex items-center gap-2 flex-1">
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200" />
                    <Database className="h-3.5 w-3.5 text-primary" />
                    <span className="text-sidebar-foreground">{collection.name}</span>
                    <Badge variant="secondary" className="ml-auto text-[10px] h-4 px-1.5 font-mono">
                      {collection.documentCount.toLocaleString()}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-1 pl-8">
                  <div className="space-y-0.5">
                    {collection.fields.map((field, fi) => (
                      <motion.div
                        key={field.name}
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: fi * 0.03 }}
                      >
                        <FieldRow field={field} />
                      </motion.div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </motion.div>
          ))}
        </Accordion>
      </div>
    </div>
  );
}

function FieldRow({ field }: { field: CollectionField }) {
  return (
    <div className="flex items-center gap-2 py-1 px-2 rounded-md text-xs text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-150 cursor-default group">
      <span className="transition-transform duration-200 group-hover:scale-110">
        {typeIcons[field.type] || <Box className="h-3.5 w-3.5" />}
      </span>
      <span>{field.name}</span>
      <span className="ml-auto text-[10px] font-mono opacity-50 group-hover:opacity-100 transition-opacity duration-200">{field.type}</span>
    </div>
  );
}
