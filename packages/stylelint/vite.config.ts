import { defineConfig } from "vite-plus"

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/plugins.ts"],
    format: "esm",
    dts: true,
    clean: true,
    platform: "node",
    fixedExtension: false,
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
})
