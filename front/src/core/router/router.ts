import { bus } from "../../app/app"
import type { PageFactory } from "../../pages/types"

export interface RouteRecord {
  path: string
  name: string
  factory: PageFactory
  authRequired?: boolean
}

interface RouteMatch {
  route: RouteRecord
  params: Record<string, string>
}

export class Router {
  private currentPage: { mount: (container: HTMLElement) => Promise<void> | void; unmount: () => void } | null = null

  constructor(
    private outlet: HTMLElement,
    private routes: RouteRecord[],
    private isAuthenticated: () => boolean
  ) {
    window.addEventListener("popstate", () => {
      void this.resolve(location.pathname, true)
    })
  }

  start() {
    void this.resolve(location.pathname, true)
  }

  async go(path: string, replace = false) {
    if (location.pathname === path && !replace) {
      return
    }

    const state = { path }
    if (replace) {
      history.replaceState(state, "", path)
    } else {
      history.pushState(state, "", path)
    }

    await this.resolve(path, true)
  }

  private match(path: string): RouteMatch | null {
    // Try exact match first
    const exact = this.routes.find((route) => route.path === path)
    if (exact) {
      return { route: exact, params: {} }
    }

    // Try pattern matching
    for (const route of this.routes) {
      const params = this.matchPattern(route.path, path)
      if (params !== null) {
        return { route, params }
      }
    }

    // Return 404 route
    const notFound = this.routes.find((route) => route.path === "/404")
    if (notFound) {
      return { route: notFound, params: {} }
    }

    return null
  }

  private matchPattern(pattern: string, path: string): Record<string, string> | null {
    const patternParts = pattern.split("/").filter(Boolean)
    const pathParts = path.split("/").filter(Boolean)

    if (patternParts.length !== pathParts.length) {
      return null
    }

    const params: Record<string, string> = {}
    for (let i = 0; i < patternParts.length; i++) {
      const part = patternParts[i]
      if (part.startsWith("{") && part.endsWith("}")) {
        const paramName = part.slice(1, -1)
        params[paramName] = pathParts[i]
      } else if (part !== pathParts[i]) {
        return null
      }
    }

    return params
  }

  private async resolve(path: string, emitEvent = false) {
    const match = this.match(path)
    if (!match) {
      return
    }

    const route = match.route
    const params = match.params

    if (route.authRequired && !this.isAuthenticated()) {
      if (path !== "/login") {
        await this.go("/login", true)
      }
      return
    }

    if (this.currentPage) {
      this.currentPage.unmount()
      this.currentPage = null
    }

    this.outlet.replaceChildren()
    const page = await route.factory(params)
    this.currentPage = page
    await page.mount(this.outlet)

    if (emitEvent) {
      bus.emit("route:changed", {
        path,
        name: route.name
      })
    }
  }
}
