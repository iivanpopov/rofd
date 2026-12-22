import { defineConfig } from '@iivanpopov/kubb'

export default defineConfig({
  input: 'https://dummyjson.com/openapi.json',
  include: [
    { type: 'tag', pattern: 'Products' },
    { type: 'tag', pattern: 'Auth' },
  ],
  reactQuery: true,
})
