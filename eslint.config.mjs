// @ts-check
import globals from 'globals'
import configLove from 'eslint-config-love'
import configPrettier from 'eslint-config-prettier'

/** @type {import('eslint').Linter.Config[]} */
export default [
  { ignores: ['dist/*'] },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  configPrettier,
  {
    languageOptions: { ...globals },
    files: '**/*.ts',
    ...configLove,
    rules: {
      '@typescript-eslint/triple-slash-reference': 'off',
    },
  },
  {
    rules: {
      '@typescript-eslint/array-type': [
        'warn',
        {
          default: 'generic',
          readonly: 'array-simple',
        },
      ],
      semi: ['warn', 'single'],
    },
  },
]
