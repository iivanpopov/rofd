import { cn } from '#common/lib/class-name'

type StatefulClassName<TState> = string | ((state: TState) => string | undefined) | undefined

export const mergeClassName = <TState>(
  baseClassName: string | undefined,
  className?: StatefulClassName<TState>,
): StatefulClassName<TState> =>
  typeof className === 'function'
    ? (state) => cn(baseClassName, className(state))
    : cn(baseClassName, className)
