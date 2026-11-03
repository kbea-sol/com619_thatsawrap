import js from "@eslint/js"
import security from "eslint-plugin-security"
import securityRules from "eslint-plugin-security-rules"
import importX from "eslint-plugin-import-x"
import unicorn from "eslint-plugin-unicorn"

export default [
  {
    files: ["**/*.js"],
    ignores: ["**/*.config.js"],
    ...js.configs.recommended,
    ...security.configs.recommended.rules,
    ...unicorn.configs.recommended,
    plugins : {
      security,
      "security-rules": securityRules,
      "import-x": importX,
      unicorn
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