export interface ButtonOptions {
  label: string
  kind?: "default" | "primary" | "danger"
  type?: "button" | "submit"
  onClick?: () => void
}

export function createButton(options: ButtonOptions) {
  const button = document.createElement("button")
  button.type = options.type ?? "button"
  button.className = ["btn", options.kind === "primary" ? "btn--primary" : "", options.kind === "danger" ? "btn--danger" : ""]
    .filter(Boolean)
    .join(" ")
  button.textContent = options.label

  if (options.onClick) {
    button.addEventListener("click", (event) => {
      event.preventDefault()
      options.onClick?.()
    })
  }

  return button
}
