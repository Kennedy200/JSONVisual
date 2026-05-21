export type JsonSchema = {
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array';
  title?: string;
  description?: string;
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  enum?: any[];
  required?: string[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: 'email' | 'date-time' | 'date' | 'time' | 'uri';
  default?: any;
  [key: string]: any;
};

export interface SchemaExample {
  id: string;
  name: string;
  schema: string;
}
