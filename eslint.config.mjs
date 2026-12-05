// Minimal ESLint flat config (no plugins required).
// Requires ESLint 9+. Run: `npm run lint` (fetches ESLint on demand via npx).
export default [
  {
    files: ["**/*.js"],
    ignores: ["node_modules/**"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        // Chrome extension API
        chrome: "readonly",
        // Browser
        window: "readonly",
        document: "readonly",
        console: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        navigator: "readonly",
        location: "readonly",
        fetch: "readonly",
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "no-undef": "error",
      "no-console": "off",
      eqeqeq: ["error", "smart"],
      "prefer-const": "warn",
    },
  },
  {
    // ESLint's own config file runs in Node.
    files: ["eslint.config.mjs"],
    languageOptions: { globals: { process: "readonly" } },
  },
];
