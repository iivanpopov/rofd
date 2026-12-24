import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { afterAll } from "vite-plus/test"

export const createModuleFixture = (...files: string[]) => createRouteModuleFixture("", ...files)

export const createRouteModuleFixture = (route: string, ...files: string[]) =>
  createSourceFixture(...files.map((file) => path.join("routes", route, "_", "modules", file)))

export const createSourceFixture = (...files: string[]) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rofd-modules-"))
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }))
  for (const file of files) {
    const filename = path.join(root, "src", file)
    fs.mkdirSync(path.dirname(filename), { recursive: true })
    fs.writeFileSync(filename, "export {}\n")
  }
  return (file: string) => path.join(root, "src", file)
}
