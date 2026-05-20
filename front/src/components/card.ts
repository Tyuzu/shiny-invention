export function createCard(title: string, body: string) {
  const article = document.createElement("article")
  article.className = "panel"

  const h3 = document.createElement("h3")
  h3.textContent = title

  const p = document.createElement("p")
  p.className = "muted"
  p.textContent = body

  article.append(h3, p)
  return article
}
