import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

const backendTarget =
  process.env.VITE_BACKEND_TARGET || 'http://127.0.0.1:3001';

// Support JSX in .js files after migrating from CRA to Vite.
export default defineConfig({
  plugins: [
    react({
      include: /\.[jt]sx?$/,
      parserConfig(id) {
        if (id.endsWith('.js')) {
          return {
            syntax: 'ecmascript',
            jsx: true,
          };
        }
      },
    }),
  ],

  optimizeDeps: {
    rolldownOptions: {
      moduleTypes: {
        '.js': 'jsx',
      },
    },
  },

  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
    clearMocks: false,
    coverage: {
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/reportWebVitals.js', 'src/index.js'],
      reporter: ['text', 'html'],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },

    server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,

    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        ws: true,
      },

      '/docs': {
        target: backendTarget,
      },

      '/redoc': {
        target: backendTarget,
      },

      '/openapi.json': {
        target: backendTarget,
      },
    },
  },
});
