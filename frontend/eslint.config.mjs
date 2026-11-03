import js from "@eslint/js"
import security from "eslint-plugin-security"
import importX from "eslint-plugin-import-x"
import globals from "globals";

export default [
  // ignored files
  {
    ignores: ["**/*.config.js", "**/*.test.js"],
  },

  // language options (parse jsx)
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: {jsx: true}
      },
      globals: {
          ...globals.browser,
      }
    }
  },

  // general rules
  {
    ...js.configs.recommended,
    files: ["**/*.{js,jsx}"],
  },

  // general security rules
  {
    ...security.configs.recommended,
    files: ["**/*.{js,jsx}"],
  },

  // additional security and import rules
  {
    files: ["**/*.{js,jsx}"],
    plugins : {
      "import-x": importX,
    },
    rules: {
      "import-x/no-unresolved": "error",
      "import-x/no-duplicates": "warn",
    },
  }
]