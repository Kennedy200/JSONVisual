import { SchemaExample } from './types';

export const EXAMPLES: SchemaExample[] = [
  {
    id: 'contact_form',
    name: 'Contact Form',
    schema: JSON.stringify(
      {
        type: 'object',
        title: 'Contact Form',
        properties: {
          name: {
            type: 'string',
            title: 'Full Name',
            description: 'Please enter your full name',
            minLength: 3,
          },
          email: {
            type: 'string',
            title: 'Email Address',
            format: 'email',
          },
          subject: {
            type: 'string',
            title: 'Subject',
            enum: ['General Inquiry', 'Support', 'Feedback'],
          },
          message: {
            type: 'string',
            title: 'Message',
            maxLength: 500,
          },
          subscribe: {
            type: 'boolean',
            title: 'Subscribe to newsletter',
            default: true,
          },
        },
        required: ['name', 'email', 'message'],
      },
      null,
      2
    ),
  },
  {
    id: 'user_profile',
    name: 'User Profile',
    schema: JSON.stringify(
      {
        type: 'object',
        title: 'User Profile',
        properties: {
          username: {
            type: 'string',
            pattern: '^[a-zA-Z0-9_]+$',
            minLength: 4,
          },
          age: {
            type: 'integer',
            minimum: 18,
            maximum: 120,
          },
          address: {
            type: 'object',
            properties: {
              street: { type: 'string' },
              city: { type: 'string' },
              zipcode: { type: 'string', pattern: '^\\\\d{5}$' },
            },
            required: ['street', 'city'],
          },
          tags: {
            type: 'array',
            items: {
              type: 'string',
            },
          },
        },
        required: ['username', 'age'],
      },
      null,
      2
    ),
  },
  {
    id: 'product_catalog',
    name: 'Product Item',
    schema: JSON.stringify(
      {
        type: 'object',
        title: 'Product',
        properties: {
          id: { type: 'string' },
          price: { type: 'number', minimum: 0 },
          inStock: { type: 'boolean' },
          categories: {
            type: 'array',
            items: { type: 'string' },
          },
          variants: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                color: { type: 'string' },
                size: { type: 'string', enum: ['S', 'M', 'L', 'XL'] },
              },
              required: ['size'],
            },
          },
        },
        required: ['id', 'price'],
      },
      null,
      2
    ),
  },
  {
    id: 'api_config',
    name: 'API Config',
    schema: JSON.stringify(
      {
        type: 'object',
        title: 'API Configuration',
        properties: {
          endpoint: {
            type: 'string',
            format: 'uri',
          },
          method: {
            type: 'string',
            enum: ['GET', 'POST', 'PUT', 'DELETE'],
            default: 'GET',
          },
          headers: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                key: { type: 'string' },
                value: { type: 'string' },
              },
            },
          },
          timeout: {
            type: 'integer',
            default: 5000,
            minimum: 1000,
          },
          retry: {
            type: 'boolean',
            default: false,
          },
        },
        required: ['endpoint', 'method'],
      },
      null,
      2
    ),
  },
];
