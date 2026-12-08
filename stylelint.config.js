/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-recommended"],
  // Only the library styles ship; dev/ and examples/ are not linted
  ignoreFiles: ["dev/**", "examples/**"],
  plugins: ["stylelint-plugin-use-baseline"],
  rules: {
    // Keep in sync with the Baseline year in .browserslistrc
    "plugin/use-baseline": [
      true,
      {
        available: 2022,
        // lightningcss compiles nesting away for the targets in .browserslistrc
        ignoreSelectors: ["nesting"],
      },
    ],
  },
};
