import { useState } from 'react'
import { useI18n } from './i18n'
import { languages } from './locales'

export default function App() {
  const { t, lang, setLang } = useI18n()
  const [count, setCount] = useState(0)

  return (
    <main>
      <h1>{t.title}</h1>
      <p>{t.intro}</p>
      <p>{t.favoriteColor}</p>

      <button type="button" onClick={() => setCount((c) => c + 1)}>
        {t.counter(count)}
      </button>

      <div className="languages">
        {languages.map((l) => (
          <button
            key={l.code}
            type="button"
            className={l.code === lang ? 'lang active' : 'lang'}
            aria-pressed={l.code === lang}
            onClick={() => setLang(l.code)}
          >
            <img src={l.flag} alt="" className="flag" />
            {l.name}
          </button>
        ))}
      </div>
    </main>
  )
}
