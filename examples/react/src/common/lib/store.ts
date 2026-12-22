import { useSyncExternalStore } from "react"

type StoreSetAction<Value> = ((prev: Value) => Partial<Value>) | Partial<Value>

type StoreListener<Value> = (state: Value, prevState: Value) => void

type StoreCreator<Value> = (set: (action: StoreSetAction<Value>) => void, get: () => Value) => Value

export interface StoreApi<Value> {
  get: () => Value
  getInitial: () => Value
  set: (action: StoreSetAction<Value>) => void
  subscribe: (listener: StoreListener<Value>) => () => void

  use: (() => Value) &
    (<Selected>(selector: (state: Value) => Selected) => Selected) &
    (<Selected>(selector?: (state: Value) => Selected) => Selected | Value)
}

export const createStore = <Value>(createState: StoreCreator<Value> | Value): StoreApi<Value> => {
  let state: Value
  let initialState: Value
  const listeners: Set<StoreListener<Value>> = new Set()

  const setState: StoreApi<Value>["set"] = (action: StoreSetAction<Value>) => {
    const nextState = typeof action === "function" ? action(state) : action

    if (!Object.is(nextState, state)) {
      const prevState = state
      state = (
        typeof nextState !== "object" || nextState === null || Array.isArray(nextState)
          ? nextState
          : { ...state, ...nextState }
      ) as Value

      listeners.forEach((listener) => listener(state, prevState))
    }
  }

  const subscribe = (listener: StoreListener<Value>) => {
    listeners.add(listener)

    return () => {
      listeners.delete(listener)
    }
  }

  const getState = () => state
  const getInitialState = () => initialState

  if (typeof createState === "function") {
    initialState = state = (createState as StoreCreator<Value>)(setState, getState)
  } else {
    initialState = state = createState
  }

  const useStore = (<Selected>(selector?: (state: Value) => Selected): Selected | Value =>
    useSyncExternalStore(
      subscribe,
      () => (selector ? selector(getState()) : getState()),
      () => (selector ? selector(getInitialState()) : getInitialState()),
    )) as StoreApi<Value>["use"]

  return {
    set: setState,
    get: getState,
    getInitial: getInitialState,
    use: useStore,
    subscribe,
  }
}
