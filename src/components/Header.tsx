import React, { useRef } from 'react';
import { ClipboardCopy, Terminal, Play, Zap, Database, Download, FileJson, Upload } from 'lucide-react';
import { cn } from '../lib/utils';
import { EXAMPLES } from '../examples';

interface HeaderProps {
  onSelectExample: (schemaStr: string) => void;
  onGenerateFakeData: () => void;
  onCopyJson: () => void;
  hasErrors: boolean;
  schemaStr: string;
}

export function Header({ onSelectExample, onGenerateFakeData, onCopyJson, hasErrors, schemaStr }: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        onSelectExample(content);
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleExportSchema = () => {
    const blob = new Blob([schemaStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'schema.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <header className="h-14 border-b border-[hsl(var(--border))] flex items-center justify-between px-4 bg-[hsl(var(--card))] shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-[hsl(var(--primary))]/10 flex items-center justify-center border border-[hsl(var(--primary))]/30">
          <Terminal className="w-5 h-5 text-[hsl(var(--primary))]" />
        </div>
        <h1 className="font-mono font-bold tracking-tight text-[hsl(var(--foreground))] text-lg flex items-center gap-2">
          JSONVisual
          <span className="text-[10px] uppercase font-sans tracking-widest bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] px-1.5 py-0.5 rounded-sm">
            Beta
          </span>
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <input 
          type="file" 
          accept=".json" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleImport} 
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors border border-transparent hover:border-[hsl(var(--border))]"
          title="Import Schema"
        >
          <Upload className="w-4 h-4" />
          <span className="hidden sm:inline">Import</span>
        </button>

        <button
          onClick={handleExportSchema}
          className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors border border-transparent hover:border-[hsl(var(--border))]"
          title="Export Schema"
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Export</span>
        </button>

        <div className="h-4 w-px bg-[hsl(var(--border))] mx-1"></div>

        <select 
          onChange={(e) => {
            const ex = EXAMPLES.find(ex => ex.id === e.target.value);
            if (ex) onSelectExample(ex.schema);
            e.target.value = "";
          }}
          className="bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] text-sm rounded-md px-3 py-1.5 border border-[hsl(var(--border))] focus:outline-none focus:border-[hsl(var(--primary))] font-mono"
        >
          <option value="">Load Example...</option>
          {EXAMPLES.map(ex => (
            <option key={ex.id} value={ex.id}>{ex.name}</option>
          ))}
        </select>

        <div className="h-4 w-px bg-[hsl(var(--border))] mr-1"></div>

        <button
          onClick={onGenerateFakeData}
          disabled={hasErrors}
          className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/30 hover:bg-[hsl(var(--primary))]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Zap className="w-4 h-4" />
          Auto-fill
        </button>

        <button
          onClick={onCopyJson}
          className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md bg-[hsl(var(--foreground))] text-[hsl(var(--background))] hover:bg-[hsl(var(--foreground))]/90 transition-colors"
        >
          <ClipboardCopy className="w-4 h-4" />
          Export JSON
        </button>
      </div>
    </header>
  );
}
