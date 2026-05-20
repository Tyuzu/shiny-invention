import type { EventBus } from "../core/events/emitter"
import type { EventMap } from "../core/events/events"

export function installNotifications(bus: EventBus, host: HTMLElement) {
  bus.on("ui:toast", (event) => {
    const toast = document.createElement("div")
    toast.className = "toast"
    toast.textContent = event.message
    host.append(toast)

    const timeout = event.timeoutMs ?? 3000
    window.setTimeout(() => {
      toast.remove()
    }, timeout)
  })
}
