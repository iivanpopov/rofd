import { defineConfig } from "vite-plus"

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/presets.ts"],
    format: "esm",
    dts: true,
    clean: true,
    platform: "node",
    fixedExtension: false,
    deps: {
      alwaysBundle: ["vite-plus/lint/plugins", "@oxlint/plugins"],
      onlyBundle: ["@oxlint/plugins"],
    },
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
})
