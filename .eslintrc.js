module.exports = {
  root: true,

  env: {
    node: true,
  },
  extends: ['plugin:vue/recommended', 'eslint:recommended'],
  parserOptions: {
    parser: '@babel/eslint-parser',
  },
  rules: {
    'no-console': 0,
    'no-unused-vars': 0,
    'no-debugger': 0,
    'space-before-function-paren': 0,
    'array-callback-return': 0,
    'prefer-promise-reject-errors': 0,
    'vue/no-multiple-template-root': 0,
    'vue/multiline-html-element-content-newline': 0,
    'vue/singleline-html-element-content-newline': 0,
    'vue/no-v-html': 0,
    'vue/name-property-casing': ['error', 'PascalCase'],
    'vue/html-self-closing': 0,
    'vue/multi-word-component-names': 0,
    'vue/max-attributes-per-line': 0,
    'vue/no-unused-components': 0,
    'vue/html-indent': 0,
    'vue/no-v-model-argument': 0,
  },
}
