import antfu from "@antfu/eslint-config";

export default antfu(
  {
    stylistic: false,
  },
  {
    rules: {
      // Ignore rules clashing with Oxfmt
      "unicorn/number-literal-case": "off",
      "vue/html-closing-bracket-newline": "off",
      "vue/html-indent": "off",
      "vue/html-quotes": "off",
      "vue/html-self-closing": "off",
      "vue/multiline-html-element-content-newline": "off",
      "vue/singleline-html-element-content-newline": "off",

      // A `@param` that would only repeat the name and type is left out.
      "jsdoc/check-param-names": ["warn", { disableMissingParamChecks: true }],
    },
  },
);
