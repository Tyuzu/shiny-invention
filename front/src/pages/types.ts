export interface PageContext {
  mountPoint: HTMLElement
}

export interface Page {
  mount(container: HTMLElement): Promise<void> | void
  unmount(): void
}

export type PageFactory = (params?: Record<string, string>) => Promise<Page> | Page
