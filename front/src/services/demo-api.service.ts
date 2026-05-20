import { ApiClient } from "../core/api/api-client"

export interface TodoItem {
  id: number
  title: string
  completed: boolean
}

export class DemoApiService {
  private client = new ApiClient("https://jsonplaceholder.typicode.com")

  async loadTodos() {
    try {
      return await this.client.get<TodoItem[]>("/todos?_limit=5", {
        timeoutMs: 8000
      })
    } catch {
      return [
        { id: 1, title: "Offline fallback item", completed: false },
        { id: 2, title: "Second fallback item", completed: true }
      ]
    }
  }
}
