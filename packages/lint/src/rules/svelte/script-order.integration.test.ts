import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { basename, join, resolve } from "node:path"

import { afterAll, expect, it } from "vite-plus/test"

interface OxlintDiagnostic {
  code: string
  message: string
  filename: string
  labels?: Array<{
    span?: {
      line: number
      column: number
    }
  }>
}

interface OxlintJsonOutput {
  diagnostics: OxlintDiagnostic[]
  number_of_files: number
}

const packageRoot = resolve(import.meta.dirname, "../../..")
const pluginPath = join(packageRoot, "dist/index.js")
const oxlintBin = join(packageRoot, "node_modules/.bin/oxlint")

const tempDirs: string[] = []

afterAll(() => {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true })
  }
})

const createFixtureDir = (files: Record<string, string>): { dir: string; paths: string[] } => {
  const dir = mkdtempSync(join(tmpdir(), "rofd-svelte-script-order-"))
  tempDirs.push(dir)

  const paths: string[] = []
  for (const [name, content] of Object.entries(files)) {
    const filePath = join(dir, name)
    writeFileSync(filePath, content, "utf8")
    paths.push(filePath)
  }

  return { dir, paths }
}

const runOxlint = (dir: string, paths: string[]): OxlintJsonOutput => {
  expect(
    existsSync(pluginPath),
    `Built plugin missing at ${pluginPath}. Run pnpm build:packages.`,
  ).toBe(true)
  expect(existsSync(oxlintBin), `Local oxlint binary missing at ${oxlintBin}.`).toBe(true)

  const configPath = join(dir, ".oxlintrc.json")
  writeFileSync(
    configPath,
    JSON.stringify({
      categories: { correctness: "off" },
      jsPlugins: [{ name: "rofd", specifier: pluginPath }],
      rules: {
        "rofd/svelte-script-order": "error",
      },
    }),
    "utf8",
  )

  const result = spawnSync(oxlintBin, ["--config", configPath, "--format", "json", ...paths], {
    cwd: packageRoot,
    encoding: "utf8",
  })

  expect(result.error, `Failed to start oxlint: ${result.error?.message}`).toBeUndefined()
  expect(
    result.status === 0 || result.status === 1,
    `Unexpected oxlint exit code ${result.status}.\nstderr: ${result.stderr}\nstdout: ${result.stdout}`,
  ).toBe(true)

  const parsed = JSON.parse(result.stdout) as OxlintJsonOutput
  expect(typeof parsed.number_of_files).toBe("number")
  expect(Array.isArray(parsed.diagnostics)).toBe(true)

  const unexpected = parsed.diagnostics.filter((d) => d.code !== "rofd(svelte-script-order)")
  expect(
    unexpected,
    `Unexpected diagnostics: ${JSON.stringify(unexpected, null, 2)}`,
  ).toStrictEqual([])

  return parsed
}

const summarize = (output: OxlintJsonOutput) =>
  output.diagnostics
    .map((d) => ({
      file: basename(d.filename),
      line: d.labels?.[0]?.span?.line,
      column: d.labels?.[0]?.span?.column,
      code: d.code,
      message: d.message,
    }))
    .toSorted((a, b) => a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0))

it("Should check real Svelte and non-Svelte files through Oxlint with the built plugin", () => {
  const { dir, paths } = createFixtureDir({
    "no-script.svelte": "<p>No script</p>\n",
    "valid-script.svelte": [
      '<script lang="ts">',
      '  import { onMount } from "svelte"',
      "  interface Props { id: number }",
      "  let { id }: Props = $props()",
      "  let count = $state(0)",
      "  const total = $derived(count + id)",
      "  function inc() { count += 1 }",
      "  onMount(inc)",
      "  export function getTotal() { return total }",
      "</script>",
      "<button onclick={inc}>{total}</button>",
      "",
    ].join("\n"),
    "multiple-violations.svelte": [
      '<script lang="ts">',
      "  const total = $derived(count)",
      "  let count = $state(0)",
      "  function helper() {}",
      "  let open = $state(false)",
      "</script>",
      "<p>{total} {open}</p>",
      "",
    ].join("\n"),
    "two-scripts-valid.svelte": [
      '<script module lang="ts">',
      '  import type { Snippet } from "svelte"',
      "  export type Item = { id: number }",
      "  function build() { return 1 }",
      "  export const DEFAULT_ID = build()",
      "</script>",
      '<script lang="ts">',
      '  import { onMount } from "svelte"',
      "  let open = $state(false)",
      "  function reset() { open = false }",
      "  onMount(reset)",
      "  export { reset }",
      "</script>",
      "<p>{open}</p>",
      "",
    ].join("\n"),
    "two-scripts-module-invalid.svelte": [
      '<script module lang="ts">',
      "  export const DEFAULT_ID = 1",
      "  function helper() { return 1 }",
      "</script>",
      '<script lang="ts">',
      "  let open = $state(false)",
      "</script>",
      "<p>{open}</p>",
      "",
    ].join("\n"),
    "two-scripts-instance-invalid.svelte": [
      '<script module lang="ts">',
      "  export const DEFAULT_ID = 1",
      "</script>",
      '<script lang="ts">',
      "  function helper() {}",
      "  let open = $state(false)",
      "</script>",
      "<p>{open}</p>",
      "",
    ].join("\n"),
    "two-scripts-both-invalid.svelte": [
      '<script module lang="ts">',
      "  export const DEFAULT_ID = 1",
      "  function build() { return 1 }",
      "</script>",
      '<script lang="ts">',
      "  function reset() {}",
      "  let open = $state(false)",
      "</script>",
      "<p>{open}</p>",
      "",
    ].join("\n"),
    "model.svelte.ts":
      'export function pub() {}\nconst x = $derived(1)\nimport { onMount } from "svelte"\n',
    "model.svelte.js":
      'export function pub() {}\nconst x = $derived(1)\nimport { onMount } from "svelte"\n',
    "plain.ts":
      'export function pub() {}\nconst x = $derived(1)\nimport { onMount } from "svelte"\n',
    "plain.tsx":
      'export function pub() {}\nconst x = $derived(1)\nimport { onMount } from "svelte"\n',
    "plain.js":
      'export function pub() {}\nconst x = $derived(1)\nimport { onMount } from "svelte"\n',
  })

  const output = runOxlint(dir, paths)
  expect(output.number_of_files).toBe(paths.length)
  expect(summarize(output)).toStrictEqual([
    {
      file: "multiple-violations.svelte",
      line: 3,
      column: 3,
      code: "rofd(svelte-script-order)",
      message: "Place count before total in the Svelte script.",
    },
    {
      file: "two-scripts-both-invalid.svelte",
      line: 3,
      column: 3,
      code: "rofd(svelte-script-order)",
      message: "Place functions before exports in the Svelte script.",
    },
    {
      file: "two-scripts-both-invalid.svelte",
      line: 7,
      column: 3,
      code: "rofd(svelte-script-order)",
      message: "Place state before functions in the Svelte script.",
    },
    {
      file: "two-scripts-instance-invalid.svelte",
      line: 6,
      column: 3,
      code: "rofd(svelte-script-order)",
      message: "Place state before functions in the Svelte script.",
    },
    {
      file: "two-scripts-module-invalid.svelte",
      line: 3,
      column: 3,
      code: "rofd(svelte-script-order)",
      message: "Place functions before exports in the Svelte script.",
    },
  ])
})
