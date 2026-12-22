export type AsyncResult<T> = { ok: true; data: T } | { ok: false; error: unknown }

export const toResult = async <T>(promise: Promise<T>): Promise<AsyncResult<T>> => {
  try {
    return { ok: true, data: await promise }
  } catch (error) {
    return { ok: false, error }
  }
}
