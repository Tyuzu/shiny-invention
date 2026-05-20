export interface InputOptions {
  label: string
  name: string
  type?: string
  value?: string
  placeholder?: string
  autocomplete?: string
}

export function createField(options: InputOptions) {
  const wrapper = document.createElement("label")
  wrapper.className = "field"

  const span = document.createElement("span")
  span.textContent = options.label

  const input = document.createElement("input")
  input.name = options.name
  input.type = options.type ?? "text"
  input.value = options.value ?? ""
  input.placeholder = options.placeholder ?? ""
  if (options.autocomplete) {
    input.autocomplete = options.autocomplete
  }

  wrapper.append(span, input)
  return { wrapper, input }
}
