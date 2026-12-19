// @ts-check
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import eslintPrettier from 'eslint-plugin-prettier/recommended'
import configPrettier from 'eslint-config-prettier'
import globals from 'globals'

/** @type {import('eslint').Linter.Config[]} */
export default defineConfig(
  globalIgnores([
    '**/dist/**',
    '**/build/**',
    'pnpm-lock.yaml',
    'yarn.lock',
    'bun.lock',
    'package-lock.json',
    '**/.astro/**',
    '**/coverage/**',
    'node_modules',
    '.trash',
    '_trash',
    '*.mdx',
    '*.md',
  ]),
  [
    {
      languageOptions: {
        parser: '@typescript-eslint/parser',
        parserOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module',
        },
        globals: { ...globals.browser, ...globals.node },
      },
    },
    configPrettier,
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      files: ['**/*.ts'],
      rules: {
        '@typescript-eslint/triple-slash-reference': 'off',
        '@typescript-eslint/no-unused-vars': [
          'error',
          {
            argsIgnorePattern: '^_',
            varsIgnorePattern: '^_',
            caughtErrorsIgnorePattern: '^_',
          },
        ],
        '@typescript-eslint/array-type': [
          'warn',
          {
            default: 'generic',
            readonly: 'array-simple',
          },
        ],
      },
    },
    {
      files: ['**/tests/**/*.ts', '**/*.test.ts', '**/*.test-d.ts'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        'no-control-regex': 'off',
      },
    },
    {
      rules: {
        semi: ['warn', 'never'],
      },
    },
  ],
)
