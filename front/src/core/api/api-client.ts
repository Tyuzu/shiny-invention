import { bus } from "../../app/app"

export interface ApiOptions extends RequestInit {
  timeoutMs?: number
}

export class ApiClient {
  constructor(private baseUrl = "http://localhost:8080") {}

  async request<T>(path: string, options: ApiOptions = {}) {
    const id = crypto.randomUUID()
    const method = (options.method ?? "GET").toUpperCase()

    const url = `${this.baseUrl}${path}`
    bus.emit("api:request", { id, url, method })

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), options.timeoutMs ?? 15000)

    try {
      // Inject auth header if available
      const headers = { ...options.headers } as Record<string, string>
      const authHeader = sessionStorage.getItem('Authorization')
      if (authHeader) {
        headers['Authorization'] = authHeader
      }

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal
      })

      bus.emit("api:success", { id, url, status: response.status })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || response.statusText)
      }

      if (response.status === 204) {
        return undefined as T
      }

      const contentType = response.headers.get("content-type") ?? ""
      if (contentType.includes("application/json")) {
        return (await response.json()) as T
      }

      return (await response.text()) as T
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown API error"
      bus.emit("api:error", { id, url, message })
      throw error
    } finally {
      window.clearTimeout(timeout)
    }
  }

  get<T>(path: string, options: Omit<ApiOptions, "method" | "body"> = {}) {
    return this.request<T>(path, { ...options, method: "GET" })
  }

  post<T>(path: string, body: unknown, options: Omit<ApiOptions, "method"> = {}) {
    return this.request<T>(path, {
      ...options,
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(options.headers ?? {})
      },
      body: JSON.stringify(body)
    })
  }

  put<T>(path: string, body: unknown, options: Omit<ApiOptions, "method"> = {}) {
    return this.request<T>(path, {
      ...options,
      method: "PUT",
      headers: {
        "content-type": "application/json",
        ...(options.headers ?? {})
      },
      body: JSON.stringify(body)
    })
  }

  delete<T>(path: string, options: Omit<ApiOptions, "method" | "body"> = {}) {
    return this.request<T>(path, { ...options, method: "DELETE" })
  }
}
