import js from "@eslint/js"
import security from "eslint-plugin-security"
import importX from "eslint-plugin-import-x"

export default [
  // ignored files
  {
    ignores: ["**/*.config.js", "**/*.test.js"],
  },

  // general rules
  {
    ...js.configs.recommended,
    files: ["**/*.js"],
  },

  // general security rules
  {
    ...security.configs.recommended,
    files: ["**/*.js"],
  },

  // additional security and import rules
  {
    files: ["**/*.js"],
    plugins : {
      "import-x": importX,
    },
    rules: {
      "import-x/no-unresolved": "error",
      "import-x/no-duplicates": "warn",
    },
  }
]