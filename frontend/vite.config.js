
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [
    react({
      include: /\.[jt]sx?$/,
      parserConfig(id) {
        if (id.endsWith('.js')) {
          return {
            syntax: 'ecmascript',
            jsx: true
          };
        }
      }
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true
  }
});
