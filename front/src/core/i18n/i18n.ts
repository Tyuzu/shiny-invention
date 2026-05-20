import { bus } from "../../app/app"
import type { Locale } from "../events/events"

type Messages = Record<string, string>

const loaders = import.meta.glob("../../i18n/*.json", { import: "default" }) as Record<
  string,
  () => Promise<Messages>
>

export class I18n {
  private locale: Locale = "en"
  private messages: Messages = {}

  async init(locale: Locale) {
    await this.setLocale(locale)
  }

  getLocale() {
    return this.locale
  }

  async setLocale(locale: Locale) {
    const loader = loaders[`../../i18n/${locale}.json`]
    if (!loader) {
      throw new Error(`Missing locale: ${locale}`)
    }

    this.messages = await loader()
    this.locale = locale
    document.documentElement.lang = locale
    bus.emit("i18n:loaded", { locale })
    bus.emit("i18n:changed", { locale })
  }

  t(key: string, fallback = key) {
    return this.messages[key] ?? fallback
  }
}
