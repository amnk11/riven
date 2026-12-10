import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['index.ts', 'client.ts'], 
  format: ['cjs', 'esm'],           
  dts: true,
  external: [
    'better-auth',
    'better-auth/react',
    'better-auth/adapters/drizzle',
    '@repo/database',
    '@repo/email', 
    '@react-email/render', 
    'js-beautify', 
    './lib/beautify'
  ],
  shims: true,
  clean: true,
});