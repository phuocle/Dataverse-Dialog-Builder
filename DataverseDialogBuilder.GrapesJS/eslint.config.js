const js = require("@eslint/js");

module.exports = [
  js.configs.recommended,
  {
    files: ["src/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        console: "readonly",
        document: "readonly",
        window: "readonly",
        parent: "readonly",
        sessionStorage: "readonly",
        localStorage: "readonly",
        XMLHttpRequest: "readonly",
        DOMParser: "readonly",
        XMLSerializer: "readonly",
        setTimeout: "readonly",
        Xrm: "readonly"
      }
    },
    rules: {
      "no-unused-vars": ["warn", { "argsIgnorePattern": "^_|^opts$|^options$|^sender$|^editor$|^el$" }],
      "no-console": "off",
      "prefer-const": "warn",
      "no-var": "error",
      "eqeqeq": ["warn", "smart"],
      "no-useless-escape": "warn"
    }
  }
];