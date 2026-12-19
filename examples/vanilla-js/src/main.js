// @ts-check
import { I18N } from 'simple-i18n-ts'
import { en, enGB, es, languages } from './locales/index.js'

const i18n = new I18N(en)
i18n.add('es', es)
i18n.addPartial('en-GB', enGB) // only the British spellings; the rest falls back to en
i18n.selectLang() // pick the browser's language now that all languages are registered

const t = i18n.msg // always holds the selected language's messages

/** @typedef {'title' | 'intro' | 'favoriteColor'} TextKey  The messages used with data-i18n */
let count = 0

const counterButton = /** @type {HTMLButtonElement} */ (document.getElementById('counter'))
const languageBar = /** @type {HTMLElement} */ (document.getElementById('languages'))

// One button per language, built once.
const languageButtons = languages.map((lang) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'lang'
  button.dataset.lang = lang.code
  const flag = document.createElement('img')
  flag.src = lang.flag
  flag.alt = ''
  flag.className = 'flag'
  button.append(flag, lang.name)
  button.addEventListener('click', () => {
    i18n.selectLang(lang.code)
    render()
  })
  languageBar.append(button)
  return button
})

counterButton.addEventListener('click', () => {
  count++
  render()
})

/** Writes the selected language's messages into the page. */
function render() {
  document.documentElement.lang = i18n.realCurrentLang
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = /** @type {TextKey} */ (/** @type {HTMLElement} */ (el).dataset.i18n)
    el.textContent = t[key]
  }
  counterButton.textContent = t.counter(count)
  for (const button of languageButtons) {
    const active = button.dataset.lang === i18n.realCurrentLang
    button.classList.toggle('active', active)
    button.setAttribute('aria-pressed', String(active))
  }
}

render()
