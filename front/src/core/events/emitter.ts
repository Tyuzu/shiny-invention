import type { EventKey, EventMap } from "./events"

type Handler<T> = (payload: T) => void

export class EventBus {
  private listeners = new Map<EventKey, Set<Handler<any>>>()

  on<K extends EventKey>(event: K, handler: Handler<EventMap[K]>) {
    const set = this.listeners.get(event) ?? new Set<Handler<EventMap[K]>>()
    set.add(handler as Handler<any>)
    this.listeners.set(event, set)

    return () => {
      set.delete(handler as Handler<any>)
    }
  }

  emit<K extends EventKey>(event: K, payload: EventMap[K]) {
    const handlers = this.listeners.get(event)
    if (!handlers) {
      return
    }

    for (const handler of handlers) {
      handler(payload)
    }
  }

  clear() {
    this.listeners.clear()
  }
}
