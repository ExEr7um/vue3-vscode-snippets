import {
  defineCheckConfig,
  defineFmtConfig,
  defineLintConfig,
  defineStagedConfig,
} from "@exer7um/vp-config"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite-plus"

export default defineConfig({
  check: defineCheckConfig(),
  fmt: defineFmtConfig(),
  lint: defineLintConfig({
    // Has its own dependencies, which are not installed with the rest of the repository
    ignorePatterns: ["demo"],
    options: { typeAware: true, typeCheck: true },
  }),
  staged: defineStagedConfig({}, { eslint: "*.{vue,js,jsx,cjs,mjs,ts,json,yaml}" }),
  test: {
    alias: {
      vscode: fileURLToPath(new URL("packages/vscode/tests/mocks/vscode.ts", import.meta.url)),
    },
  },
})
