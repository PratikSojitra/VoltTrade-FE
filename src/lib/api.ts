export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export async function api<T>(path: string, method: Method = "GET", body?: object | File): Promise<T> {
  const isFile = body instanceof File
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body && { "Content-Type": isFile ? "application/octet-stream" : "application/json" },
      body: isFile ? body : body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, "VoltTrade is not running.")
  }
  const text = await response.text()
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    // Not from the backend: the page server answers in plain text when the backend is off.
  }
  if (response.ok) return data as T
  const message = (data as { message?: string | string[] } | null)?.message
  if (message === undefined && response.status >= 500)
    throw new ApiError(response.status, "The backend is not running. Start it, then try again.")
  throw new ApiError(response.status, Array.isArray(message) ? message.join(". ") : message ?? "Something went wrong.")
}

/** For SWR. */
export const fetcher = <T,>(path: string) => api<T>(path)

export const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong.")
