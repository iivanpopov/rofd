import { notFound } from '@tanstack/react-router'
import * as v from 'valibot'

export const createRouteParams = <
  TInput extends Record<string, string>,
  TOutput extends Record<string, unknown>,
>(
  schema: v.GenericSchema<TInput, TOutput>,
) => ({
  parse: (rawParams: TInput): TOutput => {
    const parsed = v.safeParse(schema, rawParams)
    if (!parsed.success) throw notFound()
    return parsed.output
  },
  stringify: (parsedParams: TOutput): TInput =>
    Object.fromEntries(
      Object.entries(parsedParams).map(([key, value]) => [key, String(value)]),
    ) as TInput,
})
