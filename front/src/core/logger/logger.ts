export class Logger {
  constructor(private scope: string) {}

  info(message: string, data?: unknown) {
    console.info(`[${this.scope}] ${message}`, data ?? "")
  }

  warn(message: string, data?: unknown) {
    console.warn(`[${this.scope}] ${message}`, data ?? "")
  }

  error(message: string, data?: unknown) {
    console.error(`[${this.scope}] ${message}`, data ?? "")
  }
}
