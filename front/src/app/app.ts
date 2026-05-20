import { EventBus } from "../core/events/emitter"
import type { EventMap } from "../core/events/events"

export const bus = new EventBus<EventMap>()
