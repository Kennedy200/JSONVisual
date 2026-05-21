import { faker } from '@faker-js/faker';
import { JsonSchema } from '../types';

export function generateFakeData(schema: JsonSchema): any {
  if (!schema) return null;

  switch (schema.type) {
    case 'string':
      if (schema.enum) return faker.helpers.arrayElement(schema.enum);
      if (schema.format === 'email') return faker.internet.email();
      if (schema.format === 'uri') return faker.internet.url();
      if (schema.format === 'date-time') return faker.date.recent().toISOString();
      if (schema.format === 'date') return faker.date.recent().toISOString().split('T')[0];
      
      if (schema.pattern) {
        try {
          return faker.helpers.fromRegExp(schema.pattern);
        } catch {
          return faker.lorem.word();
        }
      }
      
      if (schema.title && schema.title.toLowerCase().includes('name')) return faker.person.fullName();
      return faker.lorem.words(schema.maxLength ? 1 : 2);
      
    case 'number':
    case 'integer':
      if (schema.enum) return faker.helpers.arrayElement(schema.enum);
      return faker.number.int({ min: schema.minimum ?? 0, max: schema.maximum ?? 1000 });
      
    case 'boolean':
      return faker.datatype.boolean();
      
    case 'array':
      const minItems = 1;
      const maxItems = 3;
      const length = faker.number.int({ min: minItems, max: maxItems });
      const arr = [];
      for (let i = 0; i < length; i++) {
        arr.push(generateFakeData(schema.items || { type: 'string' }));
      }
      return arr;
      
    case 'object':
    default:
      const obj: Record<string, any> = {};
      if (schema.properties) {
        Object.keys(schema.properties).forEach((key) => {
          // If properties are not required we might skip some, but for sample data let's fill all
          obj[key] = generateFakeData(schema.properties![key]);
        });
      }
      return obj;
  }
}
