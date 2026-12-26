import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";

// ESLint çekirdeği JSX içindeki bileşen kullanımını saymaz.
const jsxUsesVars = {
  create: (context) => ({
    JSXOpeningElement(node) {
      let { name } = node;
      while (name.type === "JSXMemberExpression") name = name.object;
      if (name.type === "JSXIdentifier") context.sourceCode.markVariableAsUsed(name.name, node);
    },
  }),
};

export default [
  { ignores: ["dist", "node_modules"] },
  js.configs.recommended,
  { rules: { "no-unused-vars": ["error", { varsIgnorePattern: "^_", argsIgnorePattern: "^_" }] } },
  {
    files: ["src/**/*.{js,jsx}"],
    ...reactHooks.configs.flat.recommended,
  },
  {
    files: ["src/**/*.{js,jsx}"],
    ...reactRefresh.configs.vite,
  },
  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { local: { rules: { "jsx-uses-vars": jsxUsesVars } } },
    rules: {
      "local/jsx-uses-vars": "error",
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true, allowExportNames: ["useAuth", "useCart", "useCatalog", "useTheme", "useWishlist"] }],
    },
  },
  {
    files: ["public/**"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["api/**", "server/**", "scripts/**", "tests/**", "*.config.js"],
    languageOptions: { globals: globals.node },
  },
];
