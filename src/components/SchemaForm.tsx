import React, { useState } from 'react';
import { JsonSchema } from '../types';
import { cn } from '../lib/utils';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';

interface SchemaFieldProps {
  schema: JsonSchema;
  path: string[];
  name?: string;
  value: any;
  onChange: (value: any) => void;
  required?: boolean;
}

export function SchemaField({ schema, path, name, value, onChange, required }: SchemaFieldProps) {
  const title = schema.title || name || path[path.length - 1];
  
  if (schema.type === 'object' || (!schema.type && schema.properties)) {
    return <ObjectField schema={schema} value={value} onChange={onChange} title={title} required={required} />;
  }
  
  if (schema.type === 'array') {
    return <ArrayField schema={schema} value={value} onChange={onChange} title={title} required={required} />;
  }

  return (
    <div className="flex flex-col gap-1.5 w-full mb-4">
      <label className="text-sm font-medium text-[hsl(var(--foreground))] flex items-center gap-2">
        {title}
        {required && <span className="text-[hsl(var(--secondary))]">*</span>}
      </label>
      {schema.description && (
        <span className="text-xs text-[hsl(var(--muted-foreground))]">{schema.description}</span>
      )}
      <BasicInput schema={schema} value={value} onChange={onChange} />
    </div>
  );
}

function BasicInput({ schema, value, onChange }: Omit<SchemaFieldProps, 'path' | 'name'>) {
  const type = schema.type || 'string';
  
  if (schema.enum) {
    return (
      <select
        value={value ?? ''}
        onChange={(e) => {
          let val: any = e.target.value;
          if (type === 'number' || type === 'integer') val = Number(val);
          if (val === '') val = undefined;
          onChange(val);
        }}
        className="w-full bg-[hsl(var(--input))] text-[hsl(var(--foreground))] border border-[hsl(var(--border))] rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[hsl(var(--primary))] text-sm transition-colors"
      >
        <option value="">Select an option</option>
        {schema.enum.map((opt) => (
          <option key={String(opt)} value={String(opt)}>
            {String(opt)}
          </option>
        ))}
      </select>
    );
  }

  if (type === 'boolean') {
    return (
      <div className="flex items-center mt-1">
        <label className="relative flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-[hsl(var(--muted))] peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[hsl(var(--primary))] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[hsl(var(--primary))]"></div>
        </label>
      </div>
    );
  }

  let inputType = 'text';
  if (type === 'number' || type === 'integer') inputType = 'number';
  if (schema.format === 'email') inputType = 'email';
  if (schema.format === 'date') inputType = 'date';
  if (schema.format === 'date-time') inputType = 'datetime-local';
  if (schema.format === 'time') inputType = 'time';

  return (
    <input
      type={inputType}
      value={value ?? ''}
      onChange={(e) => {
        let val: any = e.target.value;
        if ((type === 'number' || type === 'integer') && val !== '') val = Number(val);
        if (val === '') val = undefined;
        onChange(val);
      }}
      placeholder={String(schema.default ?? '')}
      min={schema.minimum}
      max={schema.maximum}
      minLength={schema.minLength}
      maxLength={schema.maxLength}
      pattern={schema.pattern}
      className={cn(
        "w-full bg-transparent text-[hsl(var(--foreground))] border-b border-[hsl(var(--border))] px-1 py-1.5",
        "focus:outline-none focus:border-[hsl(var(--primary))] text-sm transition-colors",
        "placeholder:text-[hsl(var(--muted-foreground))]"
      )}
    />
  );
}

function ObjectField({ schema, value, onChange, title, required }: any) {
  const [isExpanded, setIsExpanded] = useState(true);
  const data = value || {};

  const handleFieldChange = (key: string, fieldVal: any) => {
    onChange({ ...data, [key]: fieldVal });
  };

  return (
    <div className="mb-4 border border-[hsl(var(--border))] rounded-lg bg-[hsl(var(--background))] overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 bg-[hsl(var(--muted))]/30 hover:bg-[hsl(var(--muted))]/50 transition-colors"
      >
        <span className="font-semibold text-sm flex items-center gap-2">
          {title}
          {required && <span className="text-[hsl(var(--secondary))]">*</span>}
        </span>
        {isExpanded ? <ChevronDown className="w-4 h-4 text-[hsl(var(--muted-foreground))]" /> : <ChevronRight className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />}
      </button>
      
      {isExpanded && (
        <div className="p-4 flex flex-col gap-4">
          {schema.properties && Object.entries(schema.properties).map(([key, propSchema]) => (
            <SchemaField
              key={key}
              schema={propSchema as JsonSchema}
              path={[key]}
              name={key}
              value={data[key]}
              onChange={(val) => handleFieldChange(key, val)}
              required={(schema.required || []).includes(key)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ArrayField({ schema, value, onChange, title, required }: any) {
  const [isExpanded, setIsExpanded] = useState(true);
  const data: any[] = Array.isArray(value) ? value : [];

  const handleItemChange = (index: number, itemVal: any) => {
    const newData = [...data];
    newData[index] = itemVal;
    onChange(newData);
  };

  const handleAddItem = () => {
    onChange([...data, undefined]);
    setIsExpanded(true);
  };

  const handleRemoveItem = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  return (
    <div className="mb-4 border border-[hsl(var(--border))] rounded-lg bg-[hsl(var(--background))] overflow-hidden">
      <div className="flex items-center justify-between p-3 bg-[hsl(var(--muted))]/30">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex-1 flex items-center text-left hover:text-[hsl(var(--primary))] transition-colors"
        >
          <span className="font-semibold text-sm flex items-center gap-2">
            {title}
            {required && <span className="text-[hsl(var(--secondary))]">*</span>}
            <span className="text-xs font-normal text-[hsl(var(--muted-foreground))]">
              ({data.length} item{data.length !== 1 && 's'})
            </span>
          </span>
          {isExpanded ? <ChevronDown className="w-4 h-4 ml-2 text-[hsl(var(--muted-foreground))]" /> : <ChevronRight className="w-4 h-4 ml-2 text-[hsl(var(--muted-foreground))]" />}
        </button>
        <button
          type="button"
          onClick={handleAddItem}
          className="ml-4 p-1.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-md hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      
      {isExpanded && data.length > 0 && (
        <div className="p-4 flex flex-col gap-4">
          {data.map((item, index) => (
            <div key={index} className="flex gap-4 items-start relative pl-4 border-l-2 border-[hsl(var(--primary))]/30">
              <div className="flex-1">
                <SchemaField
                  schema={schema.items || { type: 'string' }}
                  path={[String(index)]}
                  name={`Item ${index + 1}`}
                  value={item}
                  onChange={(val) => handleItemChange(index, val)}
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveItem(index)}
                className="mt-8 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--secondary))] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function JsonForm({ schema, data, onChange }: { schema: JsonSchema, data: any, onChange: (d: any) => void }) {
  if (!schema || Object.keys(schema).length === 0) {
    return <div className="text-[hsl(var(--muted-foreground))] text-sm text-center py-10">Valid schema required to generate form</div>;
  }

  return (
    <form className="max-w-2xl mx-auto pb-10" onSubmit={e => e.preventDefault()}>
      <SchemaField
        schema={schema}
        path={[]}
        value={data}
        onChange={onChange}
      />
    </form>
  );
}
