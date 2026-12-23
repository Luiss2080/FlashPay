// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", "web-build/*", "backend/node_modules/*", "backend/dist/*"],
  },
  {
    // dotenv debe cargarse antes que el resto, y en las pruebas vi.mock va antes de importar la app.
    files: ["backend/src/index.ts", "backend/src/db/migrar.ts", "backend/src/scripts/**/*.ts", "backend/tests/**/*.ts"],
    rules: { "import/first": "off" },
  },
]);
