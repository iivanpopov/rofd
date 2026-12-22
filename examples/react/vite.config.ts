import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react"
import icons from "unplugin-icons/vite"
import { defineConfig } from "vite-plus"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routesDirectory: "./src/app",
      routeFileIgnorePattern: "^_$",
      generatedRouteTree: "./gen/route-tree.gen.ts",
      tmpDir: "./gen/.tanstack/tmp",
    }),
    react(),
    icons({
      compiler: "jsx",
      jsx: "react",
      scale: 1,
      iconCustomizer: (collection, _icon, props) => {
        props["data-icon"] = collection
        props["aria-hidden"] = "true"
      },
    }),
  ],
})
