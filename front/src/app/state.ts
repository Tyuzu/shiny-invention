import type { Locale, User } from "../core/events/events"

export interface AppState {
  startedAt: number
  online: boolean
  locale: Locale
  theme: "dark" | "light"
  user: User | null
  route: string
  pending: boolean
  notifications: { id: string; message: string; kind?: "info" | "success" | "error" }[]
}

type Listener<T> = (state: T) => void

const clone = <T>(value: T): T => {
  if (typeof structuredClone === "function") {
    return structuredClone(value)
  }

  return JSON.parse(JSON.stringify(value)) as T
}

export class Store<T extends Record<string, any>> {
  private state: T
  private listeners = new Set<Listener<T>>()

  constructor(initial: T) {
    this.state = clone(initial)
  }

  getState() {
    return this.state
  }

  setState(next: T) {
    this.state = clone(next)
    for (const listener of this.listeners) {
      listener(this.state)
    }
  }

  patch(partial: Partial<T>) {
    this.setState({
      ...this.state,
      ...partial
    })
  }

  update(updater: (state: T) => T) {
    this.setState(updater(this.state))
  }

  subscribe(listener: Listener<T>) {
    this.listeners.add(listener)
    listener(this.state)

    return () => {
      this.listeners.delete(listener)
    }
  }
}
