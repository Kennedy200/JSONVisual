import React, { useState, useEffect, useCallback, useRef } from 'react';
import Editor from '@monaco-editor/react';
import Ajv from 'ajv';
import { Header, JsonForm } from './components';
import { generateFakeData } from './lib/faker';
import { EXAMPLES } from './examples';
import { JsonSchema } from './types';
import { FileJson, AlertTriangle, BugPlay } from 'lucide-react';

const ajv = new Ajv({ strict: false });

export default function App() {
  const [schemaStr, setSchemaStr] = useState<string>(EXAMPLES[1].schema);
  const [parsedSchema, setParsedSchema] = useState<JsonSchema | null>(null);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<any>({});
  
  const [activeTab, setActiveTab] = useState<'form' | 'output' | 'test'>('form');

  const [leftWidth, setLeftWidth] = useState(40); // percentage
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  // Validate and parse schema when string changes
  useEffect(() => {
    try {
      const parsed = JSON.parse(schemaStr);
      
      // AJV schema validation of the draft-07/draft-04 structure itself
      const valid = ajv.validateSchema(parsed);
      if (!valid) {
        const errorText = ajv.errors
          ? ajv.errors.map(e => {
              const pathPart = e.instancePath ? `AtPath '${e.instancePath}'` : 'At Root';
              return `${pathPart}: ${e.message}`;
            }).join(' | ')
          : 'Invalid JSON Schema structure';
        setSchemaError(errorText);
        setParsedSchema(null);
      } else {
        setParsedSchema(parsed);
        setSchemaError(null);
      }
    } catch (err: any) {
      setSchemaError(err.message);
      setParsedSchema(null);
    }
  }, [schemaStr]);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    // Configure Monaco JSON language default choices to validate against JSON Schema Meta-Schema Draft-07
    monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      allowComments: false,
      schemas: [
        {
          uri: 'http://json-schema.org/draft-07/schema#',
          fileMatch: ['schema.json'], // Force-matches the model with path="schema.json"
        },
      ],
    });
  };

  const handleGenerateFakeData = useCallback(() => {
    if (parsedSchema) {
      const generated = generateFakeData(parsedSchema);
      setFormData(generated || {});
    }
  }, [parsedSchema]);

  const handleCopyJson = useCallback(() => {
    navigator.clipboard.writeText(JSON.stringify(formData, null, 2));
  }, [formData]);

  const validateForm = () => {
    if (!parsedSchema) return [];
    try {
      const validate = ajv.compile(parsedSchema);
      const valid = validate(formData);
      return valid ? [] : validate.errors || [];
    } catch (err: any) {
      return [{ message: err.message }];
    }
  };

  const validationErrors = validateForm();

  const startDrag = (e: React.MouseEvent) => {
    isDragging.current = true;
    document.body.style.cursor = 'col-resize';
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      if (newLeftWidth > 20 && newLeftWidth < 80) {
         setLeftWidth(newLeftWidth);
      }
    };
    
    const onMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = 'default';
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[hsl(var(--background))] overflow-hidden">
      <Header 
        onSelectExample={setSchemaStr} 
        onGenerateFakeData={handleGenerateFakeData} 
        onCopyJson={handleCopyJson}
        hasErrors={!!schemaError}
        schemaStr={schemaStr}
      />

      <div ref={containerRef} className="flex flex-1 border-t border-[hsl(var(--border))] w-full">
        {/* Left Pane: Schema Editor */}
        <div style={{ width: `${leftWidth}%` }} className="flex flex-col relative bg-[#1e1e1e]">
          <div className="h-10 flex items-center px-4 bg-[hsl(var(--muted))]/50 border-b border-[hsl(var(--border))]/50">
            <span className="text-xs font-mono text-[hsl(var(--muted-foreground))] flex items-center gap-2">
              <FileJson className="w-3.5 h-3.5" />
              schema.json
            </span>
            {schemaError && (
              <span className="ml-auto text-xs font-mono text-[hsl(var(--secondary))] flex items-center gap-1.5 font-semibold animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5" />
                {schemaError.includes('Schema Validation') ? 'Invalid Structure' : 'Syntax Error'}
              </span>
            )}
          </div>
          <div className="flex-1 relative overflow-hidden pb-1">
            <Editor
              height="100%"
              defaultLanguage="json"
              path="schema.json"
              theme="vs-dark"
              value={schemaStr}
              onMount={handleEditorDidMount}
              onChange={(val) => setSchemaStr(val || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: "JetBrains Mono, monospace",
                lineHeight: 1.5,
                padding: { top: 16 },
                scrollBeyondLastLine: false,
                wordWrap: "on"
              }}
            />
          </div>

          {/* Floating diagnostic feedback drawer */}
          {schemaError && (
            <div className="absolute bottom-0 left-0 right-0 bg-[hsl(var(--secondary))]/10 border-t border-[hsl(var(--secondary))]/30 p-3 z-10 flex gap-2.5 items-start backdrop-blur-md">
              <AlertTriangle className="w-4 h-4 text-[hsl(var(--secondary))] shrink-0 mt-0.5 select-none" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-mono font-bold text-[hsl(var(--secondary))] uppercase tracking-wider leading-none">
                  {schemaError.includes('Schema Validation') ? 'JSON Schema Spec Violation' : 'JSON Syntax Error'}
                </p>
                <p className="text-[11px] font-mono text-[hsl(var(--foreground))]/90 mt-1 select-text break-words">
                  {schemaError}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Drag Handle */}
        <div 
          onMouseDown={startDrag}
          className="w-1.5 bg-[hsl(var(--border))] flex flex-col justify-center items-center group cursor-col-resize hover:bg-[hsl(var(--primary))]/50 transition-colors z-10"
        >
          <div className="h-8 w-1 rounded-full bg-[hsl(var(--muted-foreground))]/50 group-hover:bg-[hsl(var(--foreground))] transition-colors" />
        </div>

        {/* Right Pane: Form & Output */}
        <div style={{ width: `${100 - leftWidth}%` }} className="flex flex-col bg-[hsl(var(--background))]">
          <div className="h-10 flex items-center border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30 px-2 shrink-0">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab('form')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'form' 
                  ? 'bg-[hsl(var(--background))] text-[hsl(var(--primary))] shadow-sm border border-[hsl(var(--border))]' 
                  : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                }`}
              >
                Generated Form
              </button>
              <button
                onClick={() => setActiveTab('output')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'output' 
                  ? 'bg-[hsl(var(--background))] text-[hsl(var(--primary))] shadow-sm border border-[hsl(var(--border))]' 
                  : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                }`}
              >
                JSON Output
              </button>
              <button
                onClick={() => setActiveTab('test')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'test' 
                  ? 'bg-[hsl(var(--background))] text-[hsl(var(--secondary))] shadow-sm border border-[hsl(var(--border))]' 
                  : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <BugPlay className="w-3.5 h-3.5" />
                  Test API
                </div>
              </button>
            </div>
            
            {validationErrors.length > 0 && activeTab !== 'test' && (
               <div className="ml-auto flex items-center gap-2 text-xs font-mono text-[hsl(var(--secondary))] pr-2">
                 <AlertTriangle className="w-3.5 h-3.5" />
                 {validationErrors.length} validation err{validationErrors.length !== 1 ? 's' : ''}
               </div>
            )}
          </div>

          <div className="flex-1 overflow-auto p-6 scrollbar-none relative">
            {activeTab === 'form' && parsedSchema && !schemaError && (
              <JsonForm 
                schema={parsedSchema} 
                data={formData} 
                onChange={setFormData} 
              />
            )}

            {activeTab === 'form' && schemaError && (
              <div className="flex items-center justify-center h-full text-[hsl(var(--muted-foreground))]">
                <div className="text-center">
                  <AlertTriangle className="w-10 h-10 mx-auto mb-4 text-[hsl(var(--muted-foreground))]/50" />
                  <p>Fix schema errors to view form</p>
                </div>
              </div>
            )}

            {activeTab === 'output' && (
              <Editor
                height="100%"
                defaultLanguage="json"
                theme="vs-dark"
                value={JSON.stringify(formData, null, 2)}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: "JetBrains Mono, monospace",
                  readOnly: true,
                  lineHeight: 1.5,
                }}
              />
            )}

            {activeTab === 'test' && (
              <div className="max-w-2xl mx-auto h-full flex flex-col pt-10">
                <div className="text-center mb-8">
                  <h3 className="text-xl font-semibold mb-2">Test API Endpoint</h3>
                  <p className="text-[hsl(var(--muted-foreground))] text-sm">
                    Send your generated JSON data directly to a webhook or API endpoint.
                  </p>
                </div>
                
                <div className="flex gap-2 mb-6">
                  <select className="bg-[hsl(var(--input))] border border-[hsl(var(--border))] rounded-md px-3 py-2 text-sm focus:border-[hsl(var(--secondary))] focus:outline-none">
                    <option>POST</option>
                    <option>PUT</option>
                    <option>PATCH</option>
                  </select>
                  <input 
                    type="url" 
                    placeholder="https://api.example.com/webhook"
                    className="flex-1 bg-[hsl(var(--input))] border border-[hsl(var(--border))] rounded-md px-3 py-2 text-sm focus:border-[hsl(var(--secondary))] focus:outline-none placeholder:text-[hsl(var(--muted-foreground))]"
                  />
                  <button className="bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))] px-6 py-2 rounded-md font-medium text-sm hover:opacity-90 transition-opacity flex items-center gap-2">
                    <BugPlay className="w-4 h-4" />
                    Send Request
                  </button>
                </div>
                
                <div className="bg-[#1e1e1e] border border-[hsl(var(--border))] rounded-lg overflow-hidden flex-1">
                   <div className="h-8 bg-[hsl(var(--muted))]/50 border-b border-[hsl(var(--border))]/50 flex items-center px-4 text-xs font-mono text-[hsl(var(--muted-foreground))]">
                     Request Payload
                   </div>
                   <div className="p-4 font-mono text-sm text-[hsl(var(--foreground))] whitespace-pre-wrap overflow-auto h-[calc(100%-2rem)]">
                     {JSON.stringify(formData, null, 2)}
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
