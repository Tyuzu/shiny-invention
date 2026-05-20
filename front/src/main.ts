import "./style.css"
import { bootstrap } from "./app/bootstrap"

void bootstrap()

import { registerSW } from "virtual:pwa-register"

registerSW({
  immediate: true
})
