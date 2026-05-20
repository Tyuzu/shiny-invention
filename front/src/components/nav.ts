import { bus } from "../app/app"

const navItems = [
  { href: "/", key: "nav.home" },
  { href: "/dashboard", key: "nav.dashboard" },
  { href: "/articles", key: "nav.articles" },
  { href: "/settings", key: "nav.settings" },
  { href: "/login", key: "nav.login" }
]

export function createNav(t: (key: string) => string, currentPath: string) {
  const nav = document.createElement("nav")
  nav.className = "nav"

  for (const item of navItems) {
    const link = document.createElement("a")
    link.href = item.href
    link.dataset.key = item.key
    link.textContent = t(item.key)
    if (item.href === currentPath) {
      link.setAttribute("aria-current", "page")
    }

    link.addEventListener("click", (event) => {
      event.preventDefault()
      bus.emit("ui:navigate", { path: item.href })
    })

    nav.append(link)
  }

  return nav
}
