import { createRuleTester, withSvelteFilename } from "../../lib/rule-tester"
import { sveltePropsTypeRule } from "./props-type"

const filename = "/app/card.svelte.tsx"
const inline = "let { id }: { id: number } = $props()"

createRuleTester().run("svelte-props-type", withSvelteFilename(sveltePropsTypeRule), {
  valid: [
    { filename, code: "interface Props { id: number }; let { id }: Props = $props()" },
    { filename, code: "let { value = $bindable() }: Props<T> = $props()" },
    { filename, code: "let { id } = $props()" },
    { filename, code: "let item: { id: number } = $state({ id: 1 })" },
    {
      filename,
      code: 'import type { PageProps } from "./$types"; let { data }: PageProps = $props()',
    },
    { filename, code: "let props: LayoutProps = $props()" },
    { filename, code: "let props = $props() satisfies Props" },
    { filename, code: "let data: { id: number } = api.$props()" },
    ...["model.svelte.ts", "file.ts", "file.tsx"].map((file) => ({ filename: file, code: inline })),
  ],
  invalid: [
    [inline, "{ id: number }"],
    [
      "let { workspaceId, close }: { workspaceId: number; close: () => void } = $props()",
      "{ workspaceId: number; close: () => void }",
    ],
    ["let { item }: { item?: { id: number } } = $props()", "{ item?: { id: number } }"],
    ["let props: Base & { id: number } = $props()", "Base & { id: number }"],
    ["let props = $props() as { id: number }", "{ id: number }"],
    ["let props = $props<{ id: number }>()", "{ id: number }"],
    ["let props = $props() satisfies { id: number }", "{ id: number }"],
  ].map(([code, annotation]) => {
    const column = code.indexOf(annotation)
    return {
      filename,
      code,
      errors: [
        {
          messageId: "inlineProps",
          line: 1,
          column,
          endLine: 1,
          endColumn: column + annotation.length,
        },
      ],
    }
  }),
})
