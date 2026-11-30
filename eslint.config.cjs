const nextCoreWebVitals = require('eslint-config-next/core-web-vitals')
const nextTypescript = require('eslint-config-next/typescript')
const prettierRecommended = require('eslint-plugin-prettier/recommended')

module.exports = [
  {
    // .github holds vendored agent tooling, not project source
    ignores: ['node_modules/**', '.next/**', '.github/**'],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  // Formatting options come from prettier.config.js
  prettierRecommended,
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Plain .js/.cjs files are CommonJS (no "type": "module" in package.json)
    files: ['**/*.{js,cjs}'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
]
