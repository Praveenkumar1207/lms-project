const js = require('@eslint/js');
const googleConfig = require('eslint-config-google');
const globals = require('globals');

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      ...googleConfig.rules,
      'max-len': ['error', {code: 100}],
      'valid-jsdoc': 'off',
      'require-jsdoc': 'off',
      'indent': ['error', 2],
      'new-cap': ['error', {'capIsNewExceptions': ['ENUM', 'Router']}],
    },
  },
];

