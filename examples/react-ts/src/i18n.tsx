import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { I18N } from 'simple-i18n-ts'
import { en, enGB, es } from './locales'

const i18n = new I18N(en)
i18n.add('es', es)
i18n.addPartial('en-GB', enGB) // only the British spellings; the rest falls back to en
i18n.selectLang() // pick the browser's language now that all languages are registered

interface I18nContextValue {
  /** Messages of the selected language. */
  t: typeof en
  /** The language in use, after fallback (e.g. `en` for a browser set to `en-AU`). */
  lang: string
  setLang: (lang: string) => void
}

const I18nContext = createContext<I18nContextValue | null>(null)

/**
 * `i18n.msg` is updated in place, which React can't see. Keeping the language in
 * state makes every component that calls `useI18n()` re-render when it changes.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState(i18n.realCurrentLang)

  const setLang = useCallback((newLang: string) => {
    i18n.selectLang(newLang)
    setLangState(i18n.realCurrentLang)
  }, [])

  const value = useMemo(() => ({ t: i18n.msg, lang, setLang }), [lang, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n() must be used inside <I18nProvider>')
  return value
}
