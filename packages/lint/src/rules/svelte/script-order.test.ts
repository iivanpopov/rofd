import { createRuleTester, withSvelteFilename } from "../../lib/rule-tester"
import { svelteScriptOrderRule } from "./script-order"

const filename = "/app/card.svelte.tsx"

const misplaced = (
  before: string,
  after: string,
  previous: string,
  current: string,
  options?: { line?: number; column?: number; name?: string },
) => ({
  name: options?.name,
  filename,
  code: `${before}\n${after}`,
  errors: [
    {
      messageId: "invalidSectionOrder",
      data: { current, previous },
      line: options?.line ?? 2,
      column: options?.column ?? 0,
    },
  ],
})

const SECTION_SAMPLES = {
  imports: 'import { onMount } from "svelte"',
  types: "type Props = { id: number }",
  props: "let { id }: Props = $props()",
  state: "let open = $state(false)",
  functions: "function reset() {}",
  effects: "$effect(noop)",
  exports: "export function focus() {}",
} as const

const SECTION_NAMES = [
  "imports",
  "types",
  "props",
  "state",
  "functions",
  "effects",
  "exports",
] as const

const ALL_INVERSIONS = SECTION_NAMES.flatMap((earlier, i) =>
  SECTION_NAMES.slice(i + 1).map((later) => ({ earlier, later })),
)

const validScript = (code: string, name?: string) => ({ name, filename, code })

createRuleTester().run("svelte-script-order", withSvelteFilename(svelteScriptOrderRule), {
  valid: [
    // S01: all seven sections in order, subsets, repetitions, empty script
    validScript("", "S01: empty script"),
    validScript(
      `
      import { onMount, onDestroy } from "svelte"
      import { SvelteMap, SvelteSet } from "svelte/reactivity"
      import { createQuery, createMutation } from "@tanstack/svelte-query"
      type Item = { id: string }
      interface Props { id: string }
      let { id }: Props = $props()
      const uid = $props.id()
      let selected = $state.raw<string>()
      let popup: HTMLDivElement
      const cache = new SvelteMap<string, Item>()
      const seen = new SvelteSet<string>()
      const query = createQuery(() => ({ queryKey: [id] }))
      const save = createMutation(() => ({}))
      const groups = $derived.by(() => query.data ?? [])
      function reset() { selected = undefined }
      const close = async () => {}
      onMount(reset)
      onDestroy(reset)
      $effect.pre(() => log(groups))
      export function focus() { popup?.focus() }
      export const version = 1
    `,
      "S01: all seven sections in canonical order",
    ),
    validScript(
      `
      import "./styles.css"
      let count = $state(0)
      let other = $state(1)
      export { count }
    `,
      "S01: incomplete set with repeated section",
    ),
    validScript(
      `
      const a = 1
      const b = 2
    `,
      "S01: only unrecognized statements",
    ),

    // S03: comments, blank lines, and unrecognized statements between sections
    validScript(
      `
      import { onMount } from "svelte"

      // context setup
      const ctx = getContext("app")

      type Props = { id: number }

      const DEFAULT_ID = 1

      let { id = DEFAULT_ID }: Props = $props()

      const marker = createHelper()

      let open = $state(false)

      const note = "ready"

      function toggle() { open = !open }

      onMount(toggle)

      export { toggle }
    `,
      "S03: comments, blank lines, and unrecognized statements",
    ),

    // S04: type imports, side-effect imports, interfaces, local and exported types
    validScript(
      `
      import "./reset.css"
      import type { Snippet } from "svelte"
      import { onMount } from "svelte"
      type Local = string
      interface Shape { a: Local }
      export type PublicType = Shape
      export interface PublicInterface { b: number }
      export type { Local }
      export { type Shape }
      let { id }: PublicInterface = $props()
    `,
      "S04: imports and type exports stay in imports and types",
    ),

    // S05: both forms of props, typing, destructuring, renaming, defaults, $bindable
    validScript(
      `
      interface Props {
        title: string
        open?: boolean
        count?: number
      }
      let {
        title: heading,
        open = $bindable(false),
        count = 1,
      }: Props = $props()
      const fieldId = $props.id()
      let draft = $state(heading)
    `,
      "S05: unified props section",
    ),

    // S06: all forms of state interleaved freely
    validScript(
      `
      import { SvelteMap, SvelteSet } from "svelte/reactivity"
      import { createQuery, createQueries, createInfiniteQuery, createMutation } from "@tanstack/svelte-query"
      const query = createQuery(() => ({ queryKey: ["a"] }))
      let open = $state(false)
      const label = $derived("ready")
      let popup: HTMLDivElement
      const mutation = createMutation(() => ({}))
      const map = new SvelteMap<string, number>()
      const list = createInfiniteQuery(() => ({ queryKey: ["list"] }))
      let raw = $state.raw<string[]>([])
      const computed = $derived.by(() => 42)
      const batch = createQueries(() => ({ queries: [] }))
      const set = new SvelteSet<string>()
    `,
      "S06: independent state forms interleaved in any order",
    ),

    // S07: route-derived values before local state, multiple queries with shared & independent params
    validScript(
      `
      import { createQuery } from "@tanstack/svelte-query"
      const workspaceId = $derived(page.params.workspaceId)
      const groupId = $derived(page.params.groupId)
      let search = $state("")
      const workspaceQuery = createQuery(() => ({ queryKey: ["ws", workspaceId] }))
      let selectedId = $state<string>()
      const itemsQuery = createQuery(() => ({ queryKey: ["items", workspaceId, groupId, search] }))
      const detailQuery = createQuery(() => ({ queryKey: ["detail", selectedId] }))
      const isLoading = $derived(workspaceQuery.isPending || itemsQuery.isPending)
    `,
      "S07: route derived values and interleaved queries/state",
    ),

    // S09: internal functions, all four effects, nested declarations ignored
    validScript(
      `
      import { onMount, onDestroy } from "svelte"
      function decl() {
        const inner = $derived(1)
        let nested = $state(0)
      }
      async function asyncDecl() {
        const x = $state(0)
      }
      const expr = function () {
        let y = $state(1)
      }
      const asyncExpr = async function () {}
      const arrow = () => {
        const z = $derived(2)
      }
      const asyncArrow = async () => {}
      $effect(() => {
        const inner = $state(0)
        return () => {}
      })
      $effect.pre(() => {
        const inner = $derived(1)
      })
      onMount(() => {
        const inner = () => {}
      })
      onDestroy(() => {
        function inner() {}
      })
    `,
      "S09: function forms, all four effects, nested bodies ignored",
    ),

    // S10: public exports end script, type-only exports remain in types
    validScript(
      `
      type Props = { id: number }
      export type PublicProps = Props
      export { type Props as ComponentProps }
      let { id }: Props = $props()
      let open = $state(false)
      function internal() {}
      export function show() { open = true }
      export async function refresh() {}
      export const currentId = id
      export { internal, internal as aliasInternal }
      export { open, type Props }
    `,
      "S10: exports at end and type-only exports in types",
    ),

    // S12: local implementation before effect, public wrapper or export list after effect
    validScript(
      `
      import { onMount } from "svelte"
      function openPanel() {}
      onMount(openPanel)
      export { openPanel }
      export function publicOpen() { openPanel() }
    `,
      "S12: local impl before effect, export list and wrapper after effect",
    ),

    // S13: direct dependency, multiple dependencies, transitive through unranked, default value read
    validScript(
      `
      const format = () => "default"
      const suffix = () => "!"
      let { name = format() + suffix() } = $props()
    `,
      "S13: multiple direct dependencies in default value",
    ),
    validScript(
      `
      function computeBase() { return 10 }
      const config = wrap(computeBase)
      let { count = config.value } = $props()
    `,
      "S13: transitive dependency through unranked statement",
    ),
    validScript(
      `
      import { createQuery } from "@tanstack/svelte-query"
      const path = $derived(id)
      const options = prepare(path)
      const query = createQuery(() => options)
    `,
      "S13: state query reading derived through unranked options",
    ),

    // S15: read in closure creates exemption
    validScript(
      `
      const format = () => "default"
      let { lazy = () => format() } = $props()
    `,
      "S15: read inside closure creates dependency exemption",
    ),
    validScript(
      `
      const value = () => 1
      let { count = (value as () => number)() } = $props()
    `,
      "S15: runtime read wrapped in TSAsExpression creates exemption",
    ),

    // S16: source before consumer within state
    validScript(
      `
      import { createQuery } from "@tanstack/svelte-query"
      let filter = $state("")
      const normalized = $derived.by(() => filter.trim())
      const query = createQuery(() => ({ queryKey: [normalized] }))
    `,
      "S16: source before consumer in state including $derived.by and query params",
    ),
    validScript(
      `
      import { createMutation } from "@tanstack/svelte-query"
      const mutation = createMutation(() => ({ onSuccess: () => { open = false } }))
      let open = $state(false)
    `,
      "S16: write-only inside mutation does not create reverse dependency",
    ),

    // S18: aliases, namespaces, local shadows, foreign packages, object methods
    validScript(
      `
      import { onMount as mount, onDestroy as cleanup } from "svelte"
      import * as svelte from "svelte"
      import { SvelteMap as ReactiveMap } from "svelte/reactivity"
      import * as reactivity from "svelte/reactivity"
      import { createQuery as useCustomQuery } from "@tanstack/svelte-query"
      import * as rq from "@tanstack/svelte-query"
      const map = new ReactiveMap()
      const set = new reactivity.SvelteSet()
      const q1 = useCustomQuery(() => ({}))
      const q2 = rq.createQuery(() => ({}))
      function noop() {}
      mount(noop)
      cleanup(noop)
      svelte.onMount(noop)
    `,
      "S18: aliased and namespace imports recognized",
    ),
    validScript(
      `
      import { $state as make } from "rune"
      function reset() {}
      const value = make(0)
    `,
      "S18: an aliased import from rune is not a state rune",
    ),
    validScript(
      `
      import * as api from "rune"
      api.$effect(() => {})
      function reset() {}
    `,
      "S18: a namespace import from rune is not an effect rune",
    ),
    validScript(
      `
      import { onMount } from "other-lifecycle"
      import { createQuery } from "other-query"
      import { SvelteMap } from "other-reactivity"
      import type { onDestroy } from "svelte"
      const $derived = (x: number) => x
      const $state = (x: number) => x
      const api = { $props: () => ({}), onMount: () => {} }
      const fn = () => {}
      onMount(fn)
      api.onMount()
      const q = createQuery()
      const m = new SvelteMap()
      const s = $state(0)
      const d = $derived(s)
      const p = api.$props()
    `,
      "S18: foreign packages, type-only imports, local shadows, and object methods ignored",
    ),

    // S19: transparent TS wrappers and homogeneous multi-variable declarations
    validScript(
      `
      import { SvelteMap } from "svelte/reactivity"
      let a = $state(0), b = $derived(a)
      let refA: HTMLElement, refB: HTMLDivElement
      const map = (new SvelteMap<string, number>()) satisfies Map<string, number>
      const f = (() => 1) as () => number, g = (async () => 2)
      const first = $state(0), second = 1
      let x = $state(0), y = () => 1
    `,
      "S19: TS wrappers, homogeneous multi-var, and skipped ambiguous multi-var",
    ),

    // S21: non-.svelte files skipped
    ...["model.svelte.ts", "model.svelte.js", "file.ts", "file.tsx", "file.js"].map((file) => ({
      name: `S21: skips ${file}`,
      filename: file,
      code: 'export function pub() {}\nconst path = $derived(id)\nimport { onMount } from "svelte"',
    })),

    // R1: transitive dependencies regardless of function declaration order
    validScript(
      [
        "const getLabel = () => format()",
        'function format() { return "label" }',
        "const label = $derived(getLabel())",
      ].join("\n"),
      "R1: arrow function calling later function declaration used by $derived",
    ),
    validScript(
      [
        'function format() { return "label" }',
        "const getLabel = () => format()",
        "const label = $derived(getLabel())",
      ].join("\n"),
      "R1: function declaration before arrow function used by $derived",
    ),
    validScript(
      [
        "const getLabel = () => helper()",
        "const helper = wrap(format)",
        'function format() { return "label" }',
        "const label = $derived(getLabel())",
      ].join("\n"),
      "R1: chain with unranked statement (arrow before function)",
    ),
    validScript(
      [
        'function format() { return "label" }',
        "const helper = wrap(format)",
        "const getLabel = () => helper()",
        "const label = $derived(getLabel())",
      ].join("\n"),
      "R1: chain with unranked statement (function before arrow)",
    ),

    // R2: class declaration and class expression as intermediate dependency
    validScript(
      [
        'function makeTitle() { return "title" }',
        "class Settings { title = makeTitle() }",
        "const settings = $state(new Settings())",
      ].join("\n"),
      "R2: class declaration bridges function dependency into $state",
    ),
    validScript(
      [
        'function makeTitle() { return "title" }',
        "const Settings = class { title = makeTitle() }",
        "const settings = $state(new Settings())",
      ].join("\n"),
      "R2: class expression bridges function dependency into $state",
    ),
    validScript(
      [
        'let source = $state("title")',
        "class Settings { title = source }",
        "const settings = $state(new Settings())",
      ].join("\n"),
      "R2: state source before class and consumer",
    ),

    // R3: top-level binding still shadows rune at call site
    validScript(
      ["const $state = (x: boolean) => x", "function noop() {}", "const open = $state(false)"].join(
        "\n",
      ),
      "R3: top-level $state binding still shadows rune",
    ),
  ],

  invalid: [
    // S02: all 21 inverted pairs of the 7 sections
    ...ALL_INVERSIONS.map(({ earlier, later }) =>
      misplaced(SECTION_SAMPLES[later], SECTION_SAMPLES[earlier], later, earlier, {
        name: `S02: ${earlier} after ${later}`,
      }),
    ),

    // S03: unrecognized statements and comments do not mask violations
    {
      name: "S03: violation detected across comments and unrecognized statements",
      filename,
      code: `
        const a = () => {}

        // separator comment
        const ctx = getContext("x")

        let open = $state(false)
      `,
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 7,
          column: 8,
        },
      ],
    },

    // S04: late type import and late exported type
    misplaced(
      "type Props = { id: number }",
      'import type { Snippet } from "svelte"',
      "types",
      "imports",
      { name: "S04: type import after type declaration" },
    ),
    misplaced(
      "let { id }: Props = $props()",
      "export type Props = { id: number }",
      "props",
      "types",
      { name: "S04: exported type after props" },
    ),
    misplaced("let { id } = $props()", "export { type Props }", "props", "types", {
      name: "S04: type-only export list after props",
    }),

    // S05: late props forms
    misplaced("let open = $state(false)", "let { id } = $props()", "state", "props", {
      name: "S05: $props() after state",
    }),
    misplaced("let open = $state(false)", "const uid = $props.id()", "state", "props", {
      name: "S05: $props.id() after state",
    }),

    // S08: every form of state after independent function or effect
    ...[
      "let x = $state(0)",
      "let x = $state.raw(0)",
      "const x = $derived(0)",
      "const x = $derived.by(() => 0)",
      "let popup: HTMLDivElement",
      "const m = new SvelteMap()",
      "const s = new SvelteSet()",
      "const q = createQuery(() => ({}))",
      "const q = createQueries(() => ({ queries: [] }))",
      "const q = createInfiniteQuery(() => ({}))",
      "const q = createMutation(() => ({}))",
    ].map((stateStmt) => ({
      name: `S08: "${stateStmt}" after function`,
      filename,
      code: [
        'import { SvelteMap, SvelteSet } from "svelte/reactivity"',
        'import { createQuery, createQueries, createInfiniteQuery, createMutation } from "@tanstack/svelte-query"',
        "function reset() {}",
        stateStmt,
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 4,
          column: 0,
        },
      ],
    })),
    {
      name: "S08: $state after effect",
      filename,
      code: 'import { onMount } from "svelte"\nonMount(() => {})\nlet open = $state(false)',
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "effects" },
          line: 3,
          column: 0,
        },
      ],
    },

    // S09: all four effect forms reject following functions
    ...["$effect", "$effect.pre", "onMount", "onDestroy"].map((effect) => ({
      name: `S09: function after ${effect}`,
      filename,
      code: `import { onMount, onDestroy } from "svelte"\n${effect}(sync)\nfunction reset() {}`,
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "functions", previous: "effects" },
          line: 3,
          column: 0,
        },
      ],
    })),

    // S10: exported value priority over inner declaration form
    misplaced("export let count = $state(0)", "function reset() {}", "exports", "functions", {
      name: "S10: export let $state establishes exports boundary",
    }),
    misplaced("export { localFn, type Props }", "function other() {}", "exports", "functions", {
      name: "S10: mixed export list establishes exports boundary",
    }),

    // S11: internal handler or effect after export, including reading exported function
    misplaced("export function pub() {}", "function helper() { pub() }", "exports", "functions", {
      name: "S11: internal handler reading exported function",
    }),
    misplaced("export function pub() {}", "$effect(() => { pub() })", "exports", "effects", {
      name: "S11: effect reading exported function",
    }),
    {
      name: "S11: internal handler reading exported function via unranked statement",
      filename,
      code: [
        "export function pub() {}",
        "const ref = wrap(pub)",
        "function helper() { ref() }",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "functions", previous: "exports" },
          line: 3,
          column: 0,
        },
      ],
    },
    misplaced("export { helper }", "function helper() {}", "exports", "functions", {
      name: "S11: export list before local declaration",
    }),

    // S14: unrelated declaration of later section among required declarations
    {
      name: "S14: unrelated function between required declarations",
      filename,
      code: [
        "const required = () => 1",
        "const unrelated = () => 2",
        "const mid = wrap(required)",
        "let { value = mid } = $props()",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "props", previous: "functions" },
          line: 4,
          column: 0,
        },
      ],
    },

    // S15: shadowing, property key, write-only, type-only reference do NOT exempt
    misplaced(
      "const item = $derived(1)",
      "let { value = ((item: number) => item)(2) } = $props()",
      "state",
      "props",
      { name: "S15: shadowed parameter does not create dependency" },
    ),
    misplaced(
      "const item = $derived(1)",
      "let { value = { item: 2 } } = $props()",
      "state",
      "props",
      { name: "S15: object property key does not create dependency" },
    ),
    misplaced(
      "let target: string | undefined = $state()",
      'let { value = (() => { target = "x" })() } = $props()',
      "state",
      "props",
      { name: "S15: write-only reference does not create dependency" },
    ),
    misplaced(
      "let count = $state(0)",
      "let { value }: { value: typeof count } = $props()",
      "state",
      "props",
      { name: "S15: type-only reference does not create dependency" },
    ),
    misplaced(
      "let count = $state(0)",
      "let { value = 0 as typeof count } = $props()",
      "state",
      "props",
      {
        name: "S15: type-only reference inside TSAsExpression.typeAnnotation does not create dependency",
      },
    ),

    // S16: reverse dependency inside state reports late source and names both
    {
      name: "S16: direct reverse dependency in state",
      filename,
      code: "const total = $derived(count + 1)\nlet count = $state(0)",
      errors: [
        {
          messageId: "invalidStateOrder",
          data: { source: "count", consumer: "total" },
          line: 2,
          column: 0,
        },
      ],
    },
    {
      name: "S16: reverse dependency in $derived.by",
      filename,
      code: "const list = $derived.by(() => items.filter(Boolean))\nlet items = $state<string[]>([])",
      errors: [
        {
          messageId: "invalidStateOrder",
          data: { source: "items", consumer: "list" },
          line: 2,
          column: 0,
        },
      ],
    },
    {
      name: "S16: reverse dependency in query params callback",
      filename,
      code: [
        'import { createQuery } from "@tanstack/svelte-query"',
        "const query = createQuery(() => ({ queryKey: [workspaceId] }))",
        "const workspaceId = $derived(params.id)",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidStateOrder",
          data: { source: "workspaceId", consumer: "query" },
          line: 3,
          column: 0,
        },
      ],
    },
    {
      name: "S16: reverse dependency through unranked options",
      filename,
      code: [
        'import { createQuery } from "@tanstack/svelte-query"',
        "const query = createQuery(() => options)",
        "const options = buildOptions(workspaceId)",
        "const workspaceId = $derived(params.id)",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidStateOrder",
          data: { source: "workspaceId", consumer: "query" },
          line: 4,
          column: 0,
        },
      ],
    },

    // S17: self-reference and cycle ignored while independent violation is reported
    {
      name: "S17: self-ref and cycle skipped next to independent section violation",
      filename,
      code: [
        "const self = $derived(self)",
        "const a = $derived(b)",
        "const b = $derived(a)",
        "function helper() {}",
        "let open = $state(false)",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 5,
          column: 0,
        },
      ],
    },
    {
      name: "S17: three-node cycle skipped next to independent state violation",
      filename,
      code: [
        "const a = $derived(b)",
        "const b = $derived(c)",
        "const c = $derived(a)",
        "const total = $derived(count)",
        "let count = $state(0)",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidStateOrder",
          data: { source: "count", consumer: "total" },
          line: 5,
          column: 0,
        },
      ],
    },

    // S18: aliased and namespace imports detected when misplaced
    {
      name: "S18: aliased onMount misplaced before function",
      filename,
      code: 'import { onMount as mount } from "svelte"\nmount(sync)\nfunction sync() {}',
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "functions", previous: "effects" },
          line: 3,
          column: 0,
        },
      ],
    },
    {
      name: "S18: namespace SvelteMap misplaced after function",
      filename,
      code: 'import * as reactivity from "svelte/reactivity"\nfunction noop() {}\nconst map = new reactivity.SvelteMap()',
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 3,
          column: 0,
        },
      ],
    },
    {
      name: "S18: namespace createQuery misplaced after function",
      filename,
      code: 'import * as rq from "@tanstack/svelte-query"\nfunction noop() {}\nconst q = rq.createQuery(() => ({}))',
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 3,
          column: 0,
        },
      ],
    },

    // S19: TS wrappers and homogeneous multi-variable declarations detected
    misplaced(
      "const fn = (() => {}) as () => void",
      "const value = ($state(0)) satisfies number",
      "functions",
      "state",
      { name: "S19: wrapped arrow function and wrapped $state" },
    ),
    misplaced(
      "const f = () => 1, g = () => 2",
      "let a = $state(0), b = $derived(a)",
      "functions",
      "state",
      { name: "S19: homogeneous multi-variable declarations" },
    ),

    // S20: multiple violations report only first in source order; fixing reveals next
    {
      name: "S20: reports only first violation in source order",
      filename,
      code: [
        "const total = $derived(count)",
        "let count = $state(0)",
        "function helper() {}",
        "let open = $state(false)",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidStateOrder",
          data: { source: "count", consumer: "total" },
          line: 2,
          column: 0,
        },
      ],
    },
    {
      name: "S20: after fixing first violation, next violation is reported",
      filename,
      code: [
        "let count = $state(0)",
        "const total = $derived(count)",
        "function helper() {}",
        "let open = $state(false)",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 4,
          column: 0,
        },
      ],
    },
    {
      name: "S20: section violation before state violation wins in source order",
      filename,
      code: ["function helper() {}", "const total = $derived(count)", "let count = $state(0)"].join(
        "\n",
      ),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 2,
          column: 0,
        },
      ],
    },

    // R1: independent function is not exempted alongside required functions
    {
      name: "R1: unrelated function alongside transitive chain is still flagged",
      filename,
      code: [
        "const getLabel = () => format()",
        "function unrelated() {}",
        'function format() { return "label" }',
        "const label = $derived(getLabel())",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 4,
          column: 0,
        },
      ],
    },

    // R2: class without reading function and reverse state dependency through class field
    {
      name: "R2: unused function before class does not exempt $state",
      filename,
      code: [
        'function makeTitle() { return "title" }',
        'class Settings { title = "static" }',
        "const settings = $state(new Settings())",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 3,
          column: 0,
        },
      ],
    },
    {
      name: "R2: reverse state dependency through class field reports late source",
      filename,
      code: [
        "const settings = $state(new Settings())",
        "class Settings { title = source }",
        'let source = $state("title")',
      ].join("\n"),
      errors: [
        {
          messageId: "invalidStateOrder",
          data: { source: "source", consumer: "settings" },
          line: 3,
          column: 0,
        },
      ],
    },

    // R3: nested parameter or binding named like a rune must not shadow top-level rune
    {
      name: "R3: function parameter named $state does not disable top-level $state rune",
      filename,
      code: ["function label($state: string) { return $state }", "let open = $state(false)"].join(
        "\n",
      ),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 2,
          column: 0,
        },
      ],
    },
    {
      name: "R3: renamed parameter produces the same diagnostic",
      filename,
      code: ["function label(value: string) { return value }", "let open = $state(false)"].join(
        "\n",
      ),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 2,
          column: 0,
        },
      ],
    },
    {
      name: "R3: nested $derived binding does not disable top-level $derived.by rune",
      filename,
      code: [
        "function helper() { const $derived = (x: number) => x; return $derived(1) }",
        "const total = $derived.by(() => 2)",
      ].join("\n"),
      errors: [
        {
          messageId: "invalidSectionOrder",
          data: { current: "state", previous: "functions" },
          line: 2,
          column: 0,
        },
      ],
    },
  ],
})
