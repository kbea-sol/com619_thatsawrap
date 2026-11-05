import js from '@eslint/js';
import security from 'eslint-plugin-security';
import importX from 'eslint-plugin-import-x';
import react from 'eslint-plugin-react';
import globals from 'globals';

export default [
  // ignored files
  {
    ignores: ['**/*.config.js', '**/*.test.js', 'dist/**', 'coverage/**'],
  },

  // language options (parse jsx)
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
      },
    },
  },

  // general rules
  {
    ...js.configs.recommended,
    files: ['**/*.{js,jsx}'],
  },

  // general security rules
  {
    ...security.configs.recommended,
    files: ['**/*.{js,jsx}'],
  },

  // additional security and import rules
  {
    files: ['**/*.{js,jsx}'],
    plugins: {
      'import-x': importX,
      react: react,
    },
    rules: {
      'no-unused-vars': 'error',
      'react/jsx-uses-vars': 'error',
      'import-x/no-unresolved': 'error',
      'import-x/no-duplicates': 'warn',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
];
