import js from "@eslint/js"
import security from "eslint-plugin-security"
import securityRules from "eslint-plugin-security-rules"
import importX from "eslint-plugin-import-x"
import unicorn from "eslint-plugin-unicorn"

export default [
  // ignored files
  {
    ignores: ["**/*.config.js"],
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

  // unicorn rules
  {
    files: ["**/*.js"],
    plugins: {
      unicorn
    },
    extends: ["unicorn/recommended"]
  },

  // additional security and import rules
  {
    files: ["**/*.js"],
    plugins : {
      "security-rules": securityRules,
      "import-x": importX,
    },
    rules: {
      "security-rules/browser/no-xss": "error",
      "security-rules/pg": "error",
      "security-rules/package/no-vulnerable-dependencies": "warn",
      "security-rules/pg/no-sql-injections": "error",
      "security-rules/pg/no-hardcoded-credentials": "error",
      "import-x/no-unresolved": "error",
      "import-x/no-duplicates": "warn",
    },
  }
]