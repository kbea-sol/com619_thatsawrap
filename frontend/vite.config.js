
import { defineConfig, transformWithOxc  } from 'vite';
import react from '@vitejs/plugin-react-swc';

// convert js files to jsx to fix build issues
// Added as part of migration from cra to vite
// See: https://github.com/kbea-sol/com619_thatsawrap/issues/65
const jsxInJs = {
  name: 'jsx-in-js',
  enforce: 'pre',

  async transform(code, id) {
    if (!id.split('?')[0].endsWith('.js')) {
      return null;
    }

    return transformWithOxc(code, id, {
      lang: 'jsx',
    });
  },
};

export default defineConfig({
  plugins: [
    jsxInJs,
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
  test: {
    globals: true,
    environment: 'jsdom',
    // Keep your existing setup file, if any
    setupFiles: ['./src/setupTests.js'],
    clearMocks: false,
    coverage: {
        include: ['src/**/*.{js,jsx}'],
        exclude: [
        'src/**/*.test.{js,jsx}',
        'src/reportWebVitals.js',
        'src/index.js',
        ],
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
    strictPort: true
  }
});
